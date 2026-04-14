/**
 * Email templates for order notifications
 */

export interface OrderItem {
  name: string;
  quantity: number;
  price: number;
  image?: string;
}

export interface OrderEmailData {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  orderDate: Date;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  shippingAddress: {
    address1: string;
    address2?: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
}

/**
 * Generate HTML email for order confirmation
 */
export function generateOrderConfirmationEmail(data: OrderEmailData): string {
  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(cents / 100);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  const itemsHtml = data.items
    .map(
      (item) => `
    <tr>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">
        <div style="display: flex; align-items: center; gap: 12px;">
          ${
            item.image
              ? `<img src="${item.image}" alt="${item.name}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 8px;" />`
              : ""
          }
          <div>
            <div style="font-weight: 600; color: #111827;">${item.name}</div>
            <div style="color: #6b7280; font-size: 14px;">Qty: ${item.quantity}</div>
          </div>
        </div>
      </td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right; font-weight: 600; color: #111827;">
        ${formatCurrency(item.price)}
      </td>
    </tr>
  `
    )
    .join("");

  const shippingAddressHtml = `
    ${data.shippingAddress.address1}<br/>
    ${data.shippingAddress.address2 ? `${data.shippingAddress.address2}<br/>` : ""}
    ${data.shippingAddress.city}, ${data.shippingAddress.state} ${data.shippingAddress.zip}<br/>
    ${data.shippingAddress.country}
  `;

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Order Confirmation - ${data.orderNumber}</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f9fafb;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f9fafb; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); overflow: hidden;">
          
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #1a0f14 0%, #2d1b21 100%); padding: 40px 30px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 32px; font-weight: 700; letter-spacing: 2px;">VISIONST48</h1>
              <p style="margin: 8px 0 0 0; color: #d1d5db; font-size: 14px; letter-spacing: 1px;">BUILDING TOMORROW IN THE NOW</p>
            </td>
          </tr>

          <!-- Thank You Message -->
          <tr>
            <td style="padding: 40px 30px 30px 30px; text-align: center;">
              <div style="display: inline-block; background-color: #10b981; color: white; border-radius: 50%; width: 60px; height: 60px; line-height: 60px; font-size: 30px; margin-bottom: 20px;">✓</div>
              <h2 style="margin: 0 0 12px 0; color: #111827; font-size: 28px; font-weight: 700;">Thank You for Your Order!</h2>
              <p style="margin: 0; color: #6b7280; font-size: 16px; line-height: 1.6;">
                Hi ${data.customerName}, we've received your order and will send you a shipping confirmation once your items are on their way.
              </p>
            </td>
          </tr>

          <!-- Order Details -->
          <tr>
            <td style="padding: 0 30px 30px 30px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f9fafb; border-radius: 8px; padding: 20px;">
                <tr>
                  <td style="padding-bottom: 12px;">
                    <div style="color: #6b7280; font-size: 14px; margin-bottom: 4px;">Order Number</div>
                    <div style="color: #111827; font-size: 18px; font-weight: 700;">${data.orderNumber}</div>
                  </td>
                  <td style="padding-bottom: 12px; text-align: right;">
                    <div style="color: #6b7280; font-size: 14px; margin-bottom: 4px;">Order Date</div>
                    <div style="color: #111827; font-size: 16px; font-weight: 600;">${formatDate(data.orderDate)}</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Order Items -->
          <tr>
            <td style="padding: 0 30px 30px 30px;">
              <h3 style="margin: 0 0 16px 0; color: #111827; font-size: 18px; font-weight: 700;">Order Items</h3>
              <table width="100%" cellpadding="0" cellspacing="0" style="border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
                ${itemsHtml}
              </table>
            </td>
          </tr>

          <!-- Order Summary -->
          <tr>
            <td style="padding: 0 30px 30px 30px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f9fafb; border-radius: 8px; padding: 20px;">
                <tr>
                  <td style="padding: 8px 0; color: #6b7280; font-size: 15px;">Subtotal</td>
                  <td style="padding: 8px 0; text-align: right; color: #111827; font-size: 15px; font-weight: 600;">${formatCurrency(data.subtotal)}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #6b7280; font-size: 15px;">Shipping</td>
                  <td style="padding: 8px 0; text-align: right; color: #111827; font-size: 15px; font-weight: 600;">${formatCurrency(data.shipping)}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #6b7280; font-size: 15px;">Tax</td>
                  <td style="padding: 8px 0; text-align: right; color: #111827; font-size: 15px; font-weight: 600;">${formatCurrency(data.tax)}</td>
                </tr>
                <tr style="border-top: 2px solid #d1d5db;">
                  <td style="padding: 16px 0 0 0; color: #111827; font-size: 18px; font-weight: 700;">Total</td>
                  <td style="padding: 16px 0 0 0; text-align: right; color: #111827; font-size: 20px; font-weight: 700;">${formatCurrency(data.total)}</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Shipping Address -->
          <tr>
            <td style="padding: 0 30px 30px 30px;">
              <h3 style="margin: 0 0 12px 0; color: #111827; font-size: 18px; font-weight: 700;">Shipping Address</h3>
              <div style="background-color: #f9fafb; border-radius: 8px; padding: 20px; color: #374151; font-size: 15px; line-height: 1.6;">
                <strong>${data.customerName}</strong><br/>
                ${shippingAddressHtml}
              </div>
            </td>
          </tr>

          <!-- Community Message -->
          <tr>
            <td style="padding: 0 30px 40px 30px;">
              <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); border-radius: 8px; padding: 24px; text-align: center; color: white;">
                <p style="margin: 0; font-size: 16px; line-height: 1.6;">
                  <strong>Thank you for supporting our mission!</strong><br/>
                  A portion of your purchase supports community and environmental justice initiatives.
                </p>
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 30px; background-color: #f9fafb; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0 0 12px 0; color: #6b7280; font-size: 14px;">
                Questions about your order? Contact us at <a href="mailto:support@visionst48.com" style="color: #10b981; text-decoration: none;">support@visionst48.com</a>
              </p>
              <p style="margin: 0; color: #9ca3af; font-size: 12px;">
                © ${new Date().getFullYear()} VisionSt48. All rights reserved.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

/**
 * Generate plain text version of order confirmation email
 */
export function generateOrderConfirmationText(data: OrderEmailData): string {
  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(cents / 100);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  const itemsList = data.items
    .map((item) => `  - ${item.name} (Qty: ${item.quantity}) - ${formatCurrency(item.price)}`)
    .join("\n");

  return `
VISIONST48
BUILDING TOMORROW IN THE NOW

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

THANK YOU FOR YOUR ORDER!

Hi ${data.customerName},

We've received your order and will send you a shipping confirmation once your items are on their way.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ORDER DETAILS

Order Number: ${data.orderNumber}
Order Date: ${formatDate(data.orderDate)}

ORDER ITEMS
${itemsList}

ORDER SUMMARY
Subtotal:  ${formatCurrency(data.subtotal)}
Shipping:  ${formatCurrency(data.shipping)}
Tax:       ${formatCurrency(data.tax)}
─────────────────────────────
Total:     ${formatCurrency(data.total)}

SHIPPING ADDRESS
${data.customerName}
${data.shippingAddress.address1}
${data.shippingAddress.address2 ? data.shippingAddress.address2 + "\n" : ""}${data.shippingAddress.city}, ${data.shippingAddress.state} ${data.shippingAddress.zip}
${data.shippingAddress.country}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

THANK YOU FOR SUPPORTING OUR MISSION!
A portion of your purchase supports community and environmental justice initiatives.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Questions about your order? Contact us at support@visionst48.com

© ${new Date().getFullYear()} VisionSt48. All rights reserved.
  `.trim();
}
