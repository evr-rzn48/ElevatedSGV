import { describe, it, expect } from "vitest";
import {
  generateOrderConfirmationEmail,
  generateOrderConfirmationText,
  type OrderEmailData,
} from "./emailTemplates";
import { sendEmail } from "./emailService";

describe("Order Confirmation Emails", () => {
  const mockOrderData: OrderEmailData = {
    orderNumber: "VST48-TEST-001",
    customerName: "Test Customer",
    customerEmail: "test@example.com",
    orderDate: new Date("2025-02-23T12:00:00Z"),
    items: [
      {
        name: "Elevate Liminal Cloud Zip Hoodie",
        quantity: 2,
        price: 9696, // $96.96 in cents
        image: "https://example.com/hoodie.jpg",
      },
      {
        name: "DEI Oversized Boxy Tee",
        quantity: 1,
        price: 3248, // $32.48 in cents
      },
    ],
    subtotal: 12944, // $129.44
    shipping: 500, // $5.00
    tax: 1040, // $10.40
    total: 14484, // $144.84
    shippingAddress: {
      address1: "123 Test Street",
      address2: "Apt 4B",
      city: "Portland",
      state: "OR",
      zip: "97201",
      country: "US",
    },
  };

  describe("HTML Email Template", () => {
    it("should generate valid HTML email", () => {
      const html = generateOrderConfirmationEmail(mockOrderData);

      expect(html).toBeTruthy();
      expect(html).toContain("<!DOCTYPE html>");
      expect(html).toContain("</html>");
    });

    it("should include order number", () => {
      const html = generateOrderConfirmationEmail(mockOrderData);

      expect(html).toContain(mockOrderData.orderNumber);
    });

    it("should include customer name", () => {
      const html = generateOrderConfirmationEmail(mockOrderData);

      expect(html).toContain(mockOrderData.customerName);
    });

    it("should include all order items", () => {
      const html = generateOrderConfirmationEmail(mockOrderData);

      mockOrderData.items.forEach((item) => {
        expect(html).toContain(item.name);
        expect(html).toContain(`Qty: ${item.quantity}`);
      });
    });

    it("should include order totals", () => {
      const html = generateOrderConfirmationEmail(mockOrderData);

      // Check for formatted currency values
      expect(html).toContain("$129.44"); // subtotal
      expect(html).toContain("$5.00"); // shipping
      expect(html).toContain("$10.40"); // tax
      expect(html).toContain("$144.84"); // total
    });

    it("should include shipping address", () => {
      const html = generateOrderConfirmationEmail(mockOrderData);

      expect(html).toContain(mockOrderData.shippingAddress.address1);
      expect(html).toContain(mockOrderData.shippingAddress.address2!);
      expect(html).toContain(mockOrderData.shippingAddress.city);
      expect(html).toContain(mockOrderData.shippingAddress.state);
      expect(html).toContain(mockOrderData.shippingAddress.zip);
    });

    it("should include community message", () => {
      const html = generateOrderConfirmationEmail(mockOrderData);

      expect(html).toContain("supporting our mission");
      expect(html).toContain("community and environmental justice");
    });

    it("should include brand elements", () => {
      const html = generateOrderConfirmationEmail(mockOrderData);

      expect(html).toContain("VISIONST48");
      expect(html).toContain("BUILDING TOMORROW IN THE NOW");
    });
  });

  describe("Plain Text Email Template", () => {
    it("should generate valid plain text email", () => {
      const text = generateOrderConfirmationText(mockOrderData);

      expect(text).toBeTruthy();
      expect(text.length).toBeGreaterThan(100);
    });

    it("should include order number", () => {
      const text = generateOrderConfirmationText(mockOrderData);

      expect(text).toContain(mockOrderData.orderNumber);
    });

    it("should include customer name", () => {
      const text = generateOrderConfirmationText(mockOrderData);

      expect(text).toContain(mockOrderData.customerName);
    });

    it("should include all order items", () => {
      const text = generateOrderConfirmationText(mockOrderData);

      mockOrderData.items.forEach((item) => {
        expect(text).toContain(item.name);
        expect(text).toContain(`Qty: ${item.quantity}`);
      });
    });

    it("should include order totals", () => {
      const text = generateOrderConfirmationText(mockOrderData);

      expect(text).toContain("$129.44"); // subtotal
      expect(text).toContain("$5.00"); // shipping
      expect(text).toContain("$10.40"); // tax
      expect(text).toContain("$144.84"); // total
    });

    it("should include shipping address", () => {
      const text = generateOrderConfirmationText(mockOrderData);

      expect(text).toContain(mockOrderData.shippingAddress.address1);
      expect(text).toContain(mockOrderData.shippingAddress.address2!);
      expect(text).toContain(mockOrderData.shippingAddress.city);
      expect(text).toContain(mockOrderData.shippingAddress.state);
      expect(text).toContain(mockOrderData.shippingAddress.zip);
    });

    it("should include community message", () => {
      const text = generateOrderConfirmationText(mockOrderData);

      expect(text).toContain("SUPPORTING OUR MISSION");
      expect(text).toContain("community and environmental justice");
    });
  });

  describe("Email Service", () => {
    it("should send email without errors", async () => {
      const result = await sendEmail({
        to: "test@example.com",
        subject: "Test Order Confirmation",
        html: "<p>Test HTML</p>",
        text: "Test plain text",
      });

      // In development, this should return true (simulated success)
      expect(result).toBe(true);
    });

    it("should handle email sending gracefully", async () => {
      // Test with invalid email format
      const result = await sendEmail({
        to: "invalid-email",
        subject: "Test",
        html: "<p>Test</p>",
        text: "Test",
      });

      // Should not throw, returns boolean
      expect(typeof result).toBe("boolean");
    });
  });

  describe("Email Template Edge Cases", () => {
    it("should handle items without images", () => {
      const dataWithoutImages: OrderEmailData = {
        ...mockOrderData,
        items: [
          {
            name: "Test Product",
            quantity: 1,
            price: 1000,
          },
        ],
      };

      const html = generateOrderConfirmationEmail(dataWithoutImages);
      expect(html).toContain("Test Product");
      expect(html).not.toContain("<img");
    });

    it("should handle address without address2", () => {
      const dataWithoutAddress2: OrderEmailData = {
        ...mockOrderData,
        shippingAddress: {
          ...mockOrderData.shippingAddress,
          address2: undefined,
        },
      };

      const html = generateOrderConfirmationEmail(dataWithoutAddress2);
      const text = generateOrderConfirmationText(dataWithoutAddress2);

      expect(html).toContain(mockOrderData.shippingAddress.address1);
      expect(text).toContain(mockOrderData.shippingAddress.address1);
    });

    it("should format large order totals correctly", () => {
      const largeOrderData: OrderEmailData = {
        ...mockOrderData,
        subtotal: 123456, // $1,234.56
        total: 135678, // $1,356.78
      };

      const html = generateOrderConfirmationEmail(largeOrderData);
      expect(html).toContain("$1,234.56");
      expect(html).toContain("$1,356.78");
    });
  });
});
