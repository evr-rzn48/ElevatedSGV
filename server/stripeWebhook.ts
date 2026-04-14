import { Request, Response } from "express";
import { ENV } from "./_core/env";
import * as db from "./db";
import Stripe from "stripe";
import { generateOrderConfirmationEmail, generateOrderConfirmationText } from "./emailTemplates";
import { sendOrderConfirmationEmail } from "./emailService";
import { notifyOwner } from "./_core/notification";
import { submitOrderToPrintify } from "./printify";

const stripe = new Stripe(ENV.stripeSecretKey, {
  apiVersion: "2026-01-28.clover",
});

export async function handleStripeWebhook(req: Request, res: Response) {
  const sig = req.headers["stripe-signature"];

  if (!sig) {
    console.error("[Stripe Webhook] No signature provided");
    return res.status(400).send("No signature");
  }

  let event;

  // Try dashboard webhook secret first
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      ENV.stripeWebhookSecret
    );
    console.log("[Stripe Webhook] Verified with dashboard webhook secret");
  } catch (dashboardErr: any) {
    // If dashboard secret fails, try CLI secret (for local testing with stripe listen)
    const cliSecret = process.env.STRIPE_CLI_WEBHOOK_SECRET;
    if (cliSecret) {
      try {
        event = stripe.webhooks.constructEvent(
          req.body,
          sig,
          cliSecret
        );
        console.log("[Stripe Webhook] Verified with CLI webhook secret (stripe listen)");
      } catch (cliErr: any) {
        console.error("[Stripe Webhook] Signature verification failed with both secrets");
        console.error("  Dashboard secret error:", dashboardErr.message);
        console.error("  CLI secret error:", cliErr.message);
        return res.status(400).json({ 
          error: "Webhook signature verification failed",
          message: cliErr.message,
          hint: "Make sure you're using the correct webhook secret"
        });
      }
    } else {
      console.error("[Stripe Webhook] Signature verification failed:", dashboardErr.message);
      return res.status(400).json({ 
        error: "Webhook signature verification failed",
        message: dashboardErr.message,
        hint: "If using Stripe CLI, run 'stripe listen --forward-to' and add STRIPE_CLI_WEBHOOK_SECRET"
      });
    }
  }

  // Handle test events
  if (event.id.startsWith("evt_test_")) {
    console.log("[Stripe Webhook] Test event detected, returning verification response");
    return res.json({
      verified: true,
    });
  }

  console.log(`[Stripe Webhook] Received event: ${event.type}`);

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object;
        const orderNumber = session.client_reference_id || session.metadata?.orderNumber;

        if (!orderNumber) {
          console.error("[Stripe Webhook] No order number in session");
          break;
        }

        console.log(`[Stripe Webhook] Checkout completed for order ${orderNumber}`);

        // Update order payment status
        if (session.payment_intent) {
          await db.updateOrderPaymentStatus(
            orderNumber,
            session.payment_intent as string,
            "paid"
          );
          console.log(`[Stripe Webhook] Order ${orderNumber} marked as paid`);

          // Fetch order details to send confirmation email
          try {
            const order = await db.getOrderByNumber(orderNumber);
            
            if (order) {
              // Parse order items
              const items = JSON.parse(order.items);
              
              // Generate email content
              const emailData = {
                orderNumber: order.orderNumber,
                customerName: order.customerName,
                customerEmail: order.customerEmail,
                orderDate: new Date(order.createdAt),
                items: items.map((item: any) => ({
                  name: item.name,
                  quantity: item.quantity,
                  price: item.price * item.quantity,
                  image: item.image,
                })),
                subtotal: order.subtotal,
                shipping: order.shipping,
                tax: order.tax,
                total: order.total,
                shippingAddress: {
                  address1: order.shippingAddress1,
                  address2: order.shippingAddress2 || undefined,
                  city: order.shippingCity,
                  state: order.shippingState,
                  zip: order.shippingZip,
                  country: order.shippingCountry,
                },
              };

              const htmlContent = generateOrderConfirmationEmail(emailData);
              const textContent = generateOrderConfirmationText(emailData);

              // Send confirmation email
              const emailSent = await sendOrderConfirmationEmail(
                order.customerEmail,
                order.orderNumber,
                htmlContent,
                textContent
              );

              if (emailSent) {
                console.log(`[Stripe Webhook] Order confirmation email sent to ${order.customerEmail}`);
              } else {
                console.error(`[Stripe Webhook] Failed to send order confirmation email to ${order.customerEmail}`);
              }

              // ── Submit to Printify for fulfillment ──────────────────────
              try {
                // Map cart items to Printify line items
                // Items in the DB have: productId (Printify product ID), variantId (Printify variant ID), quantity
                const printifyLineItems = items
                  .filter((item: any) => item.productId && item.variantId)
                  .map((item: any) => ({
                    productId: String(item.productId),
                    variantId: Number(item.variantId),
                    quantity: Number(item.quantity) || 1,
                  }));

                if (printifyLineItems.length === 0) {
                  console.warn(`[Stripe Webhook] Order ${order.orderNumber} has no Printify-compatible line items — skipping submission`);
                  await db.updateOrderPrintifySubmission(order.orderNumber, {
                    status: "skipped",
                    error: "No Printify product/variant IDs found in order items",
                  });
                } else {
                  const printifyResult = await submitOrderToPrintify({
                    orderNumber: order.orderNumber,
                    customerName: order.customerName,
                    customerEmail: order.customerEmail,
                    shippingAddress: {
                      address1: order.shippingAddress1,
                      address2: order.shippingAddress2 || null,
                      city: order.shippingCity,
                      state: order.shippingState,
                      zip: order.shippingZip,
                      country: order.shippingCountry,
                    },
                    items: printifyLineItems,
                  });

                  if (printifyResult.success) {
                    await db.updateOrderPrintifySubmission(order.orderNumber, {
                      status: "submitted",
                      printifyOrderId: printifyResult.printifyOrderId,
                    });
                    console.log(`[Stripe Webhook] Order ${order.orderNumber} submitted to Printify → ID: ${printifyResult.printifyOrderId}`);
                  } else {
                    await db.updateOrderPrintifySubmission(order.orderNumber, {
                      status: "failed",
                      error: printifyResult.error,
                    });
                    console.error(`[Stripe Webhook] Printify submission failed for ${order.orderNumber}: ${printifyResult.error}`);
                  }
                }
              } catch (printifyError: any) {
                console.error(`[Stripe Webhook] Unexpected error submitting to Printify:`, printifyError);
                await db.updateOrderPrintifySubmission(order.orderNumber, {
                  status: "failed",
                  error: printifyError?.message || "Unexpected error",
                }).catch(() => {});
                // Don't fail the webhook if Printify submission fails
              }

              // ── Send owner notification ──────────────────────────────────
              try {
                const itemsList = items.map((item: any) => 
                  `- ${item.name} (x${item.quantity}) - $${(item.price * item.quantity).toFixed(2)}`
                ).join('\n');

                const notificationContent = `
**Order Details**
Order Number: ${order.orderNumber}
Customer: ${order.customerName}
Email: ${order.customerEmail}

**Items Ordered**
${itemsList}

**Order Summary**
Subtotal: $${order.subtotal.toFixed(2)}
Shipping: $${order.shipping.toFixed(2)}
Tax: $${order.tax.toFixed(2)}
Total: $${order.total.toFixed(2)}

**Shipping Address**
${order.shippingAddress1}${order.shippingAddress2 ? '\n' + order.shippingAddress2 : ''}
${order.shippingCity}, ${order.shippingState} ${order.shippingZip}
${order.shippingCountry}

**Fulfillment**
Printify submission triggered automatically. Check admin dashboard for status.
                `.trim();

                const notified = await notifyOwner({
                  title: `🎉 New Order Received - ${order.orderNumber} ($${order.total.toFixed(2)})`,
                  content: notificationContent
                });

                if (notified) {
                  console.log(`[Stripe Webhook] Owner notification sent for order ${order.orderNumber}`);
                } else {
                  console.warn(`[Stripe Webhook] Failed to send owner notification for order ${order.orderNumber}`);
                }
              } catch (notificationError: any) {
                console.error(`[Stripe Webhook] Error sending owner notification:`, notificationError);
                // Don't fail the webhook if notification fails
              }
            } else {
              console.error(`[Stripe Webhook] Order ${orderNumber} not found in database`);
            }
          } catch (emailError: any) {
            console.error(`[Stripe Webhook] Error sending order confirmation email:`, emailError);
            // Don't fail the webhook if email fails
          }
        }

        break;
      }

      case "payment_intent.succeeded": {
        const paymentIntent = event.data.object;
        console.log(`[Stripe Webhook] Payment succeeded: ${paymentIntent.id}`);
        break;
      }

      case "payment_intent.payment_failed": {
        const paymentIntent = event.data.object;
        console.log(`[Stripe Webhook] Payment failed: ${paymentIntent.id}`);
        
        // Try to find order by payment intent ID and mark as failed
        // Note: This requires querying by payment intent ID which we'll need to add
        break;
      }

      default:
        console.log(`[Stripe Webhook] Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });
  } catch (error: any) {
    console.error("[Stripe Webhook] Error processing webhook:", error);
    res.status(500).send(`Webhook processing error: ${error.message}`);
  }
}
