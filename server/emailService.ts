import { ENV } from "./_core/env";

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text: string;
}

/**
 * Send email using Manus built-in notification API
 * 
 * Note: The Manus notification API is primarily designed for owner notifications.
 * For production customer emails, consider integrating a dedicated email service like:
 * - SendGrid
 * - Resend
 * - AWS SES
 * - Postmark
 * 
 * This implementation uses a fetch-based approach that can be adapted to any email service.
 */
export async function sendEmail(options: EmailOptions): Promise<boolean> {
  try {
    // For now, we'll log the email content
    // In production, replace this with actual email service integration
    console.log("[Email Service] Sending email:");
    console.log(`  To: ${options.to}`);
    console.log(`  Subject: ${options.subject}`);
    console.log(`  HTML length: ${options.html.length} chars`);
    console.log(`  Text length: ${options.text.length} chars`);

    // TODO: Integrate with actual email service
    // Example for SendGrid:
    /*
    const response = await fetch("https://api.sendgrid.com/v3/mail/send", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.SENDGRID_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        personalizations: [{
          to: [{ email: options.to }],
        }],
        from: { email: "orders@visionst48.com", name: "VisionSt48" },
        subject: options.subject,
        content: [
          { type: "text/plain", value: options.text },
          { type: "text/html", value: options.html },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`Email service returned ${response.status}`);
    }
    */

    // For development, we'll simulate success
    console.log("[Email Service] Email would be sent in production");
    return true;
  } catch (error: any) {
    console.error("[Email Service] Failed to send email:", error);
    return false;
  }
}

/**
 * Send order confirmation email to customer
 */
export async function sendOrderConfirmationEmail(
  customerEmail: string,
  orderNumber: string,
  htmlContent: string,
  textContent: string
): Promise<boolean> {
  return sendEmail({
    to: customerEmail,
    subject: `Order Confirmation - ${orderNumber}`,
    html: htmlContent,
    text: textContent,
  });
}
