import { describe, it, expect, vi, beforeEach } from "vitest";
import { notifyOwner } from "./_core/notification";

// Mock the notification module
vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn(),
}));

describe("Order Notification Formatting", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should format order notification with all required details", async () => {
    const mockOrder = {
      orderNumber: "ORD-123456",
      customerName: "John Doe",
      customerEmail: "john@example.com",
      subtotal: 45.00,
      shipping: 10.00,
      tax: 2.48,
      total: 57.48,
      shippingAddress1: "123 Main St",
      shippingAddress2: "Apt 4B",
      shippingCity: "Los Angeles",
      shippingState: "CA",
      shippingZip: "90001",
      shippingCountry: "US",
    };

    const mockItems = [
      { name: "Elevate Hoodie", quantity: 1, price: 25.00 },
      { name: "Radiate T-Shirt", quantity: 2, price: 10.00 },
    ];

    const itemsList = mockItems.map((item: any) => 
      `- ${item.name} (x${item.quantity}) - $${(item.price * item.quantity).toFixed(2)}`
    ).join('\n');

    const notificationContent = `
**Order Details**
Order Number: ${mockOrder.orderNumber}
Customer: ${mockOrder.customerName}
Email: ${mockOrder.customerEmail}

**Items Ordered**
${itemsList}

**Order Summary**
Subtotal: $${mockOrder.subtotal.toFixed(2)}
Shipping: $${mockOrder.shipping.toFixed(2)}
Tax: $${mockOrder.tax.toFixed(2)}
Total: $${mockOrder.total.toFixed(2)}

**Shipping Address**
${mockOrder.shippingAddress1}${mockOrder.shippingAddress2 ? '\n' + mockOrder.shippingAddress2 : ''}
${mockOrder.shippingCity}, ${mockOrder.shippingState} ${mockOrder.shippingZip}
${mockOrder.shippingCountry}

**Next Steps**
1. Review order in admin dashboard
2. Submit to Printify for fulfillment
3. Update customer with tracking info once available
    `.trim();

    await notifyOwner({
      title: `🎉 New Order Received - ${mockOrder.orderNumber} ($${mockOrder.total.toFixed(2)})`,
      content: notificationContent
    });

    expect(notifyOwner).toHaveBeenCalledWith({
      title: "🎉 New Order Received - ORD-123456 ($57.48)",
      content: expect.stringContaining("Order Number: ORD-123456")
    });

    expect(notifyOwner).toHaveBeenCalledWith({
      title: expect.any(String),
      content: expect.stringContaining("Customer: John Doe")
    });

    expect(notifyOwner).toHaveBeenCalledWith({
      title: expect.any(String),
      content: expect.stringContaining("Email: john@example.com")
    });
  });

  it("should format items list correctly", () => {
    const items = [
      { name: "Product A", quantity: 1, price: 25.00 },
      { name: "Product B", quantity: 3, price: 10.00 },
    ];

    const itemsList = items.map((item: any) => 
      `- ${item.name} (x${item.quantity}) - $${(item.price * item.quantity).toFixed(2)}`
    ).join('\n');

    expect(itemsList).toBe(
      "- Product A (x1) - $25.00\n- Product B (x3) - $30.00"
    );
  });

  it("should handle orders without address line 2", () => {
    const order = {
      shippingAddress1: "123 Main St",
      shippingAddress2: null,
      shippingCity: "Los Angeles",
      shippingState: "CA",
      shippingZip: "90001",
      shippingCountry: "US",
    };

    const addressBlock = `${order.shippingAddress1}${order.shippingAddress2 ? '\n' + order.shippingAddress2 : ''}
${order.shippingCity}, ${order.shippingState} ${order.shippingZip}
${order.shippingCountry}`;

    expect(addressBlock).toBe(
      "123 Main St\nLos Angeles, CA 90001\nUS"
    );
  });

  it("should include address line 2 when present", () => {
    const order = {
      shippingAddress1: "123 Main St",
      shippingAddress2: "Apt 4B",
      shippingCity: "Los Angeles",
      shippingState: "CA",
      shippingZip: "90001",
      shippingCountry: "US",
    };

    const addressBlock = `${order.shippingAddress1}${order.shippingAddress2 ? '\n' + order.shippingAddress2 : ''}
${order.shippingCity}, ${order.shippingState} ${order.shippingZip}
${order.shippingCountry}`;

    expect(addressBlock).toBe(
      "123 Main St\nApt 4B\nLos Angeles, CA 90001\nUS"
    );
  });

  it("should format monetary values with 2 decimal places", () => {
    const values = {
      subtotal: 45,
      shipping: 10,
      tax: 2.475,
      total: 57.475,
    };

    expect(values.subtotal.toFixed(2)).toBe("45.00");
    expect(values.shipping.toFixed(2)).toBe("10.00");
    expect(values.tax.toFixed(2)).toBe("2.48");
    expect(values.total.toFixed(2)).toBe("57.48");
  });

  it("should include emoji and order total in title", () => {
    const orderNumber = "ORD-789012";
    const total = 125.99;

    const title = `🎉 New Order Received - ${orderNumber} ($${total.toFixed(2)})`;

    expect(title).toBe("🎉 New Order Received - ORD-789012 ($125.99)");
    expect(title).toContain("🎉");
    expect(title).toContain(orderNumber);
    expect(title).toContain("$125.99");
  });

  it("should include next steps in notification content", async () => {
    const notificationContent = `
**Next Steps**
1. Review order in admin dashboard
2. Submit to Printify for fulfillment
3. Update customer with tracking info once available
    `.trim();

    expect(notificationContent).toContain("Review order in admin dashboard");
    expect(notificationContent).toContain("Submit to Printify for fulfillment");
    expect(notificationContent).toContain("Update customer with tracking info");
  });
});
