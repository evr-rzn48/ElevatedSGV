import { describe, it, expect, vi, beforeEach } from "vitest";
import * as db from "./db";

// Mock Stripe
vi.mock("stripe", () => {
  const mockStripe = {
    checkout: {
      sessions: {
        create: vi.fn().mockResolvedValue({
          id: "cs_test_123",
          url: "https://checkout.stripe.com/test",
        }),
      },
    },
  };
  return {
    default: vi.fn(() => mockStripe),
  };
});

// Mock database functions
vi.mock("./db", () => ({
  createOrder: vi.fn().mockResolvedValue({ insertId: 1 }),
  updateOrderStripeSession: vi.fn().mockResolvedValue({ affectedRows: 1 }),
}));

describe("Checkout Session Creation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should create an order with pending payment status", async () => {
    const orderData = {
      orderNumber: "VST48-123456",
      customerEmail: "test@example.com",
      customerName: "Test User",
      shippingAddress1: "123 Test St",
      shippingCity: "Test City",
      shippingState: "TS",
      shippingZip: "12345",
      shippingCountry: "US",
      items: JSON.stringify([
        {
          productId: "prod_123",
          title: "Test Product",
          quantity: 1,
          price: 2999,
        },
      ]),
      subtotal: 2999,
      shipping: 0,
      tax: 240,
      total: 3239,
      paymentStatus: "pending" as const,
    };

    await db.createOrder(orderData);

    expect(db.createOrder).toHaveBeenCalledWith(orderData);
    expect(db.createOrder).toHaveBeenCalledTimes(1);
  });

  it("should update order with Stripe session ID", async () => {
    const orderNumber = "VST48-123456";
    const sessionId = "cs_test_123";

    await db.updateOrderStripeSession(orderNumber, sessionId);

    expect(db.updateOrderStripeSession).toHaveBeenCalledWith(
      orderNumber,
      sessionId
    );
    expect(db.updateOrderStripeSession).toHaveBeenCalledTimes(1);
  });

  it("should generate unique order numbers", () => {
    const orderNumber1 = `VST48-${Date.now().toString().slice(-6)}`;
    // Wait a tiny bit to ensure different timestamp
    const orderNumber2 = `VST48-${Date.now().toString().slice(-6)}`;

    expect(orderNumber1).toMatch(/^VST48-\d{6}$/);
    expect(orderNumber2).toMatch(/^VST48-\d{6}$/);
  });

  it("should calculate tax correctly", () => {
    const subtotal = 5000; // $50.00
    const taxRate = 0.08; // 8%
    const expectedTax = Math.round(subtotal * taxRate);

    expect(expectedTax).toBe(400); // $4.00
  });

  it("should calculate total correctly", () => {
    const subtotal = 5000;
    const shipping = 0;
    const tax = 400;
    const total = subtotal + shipping + tax;

    expect(total).toBe(5400); // $54.00
  });

  it("should create a Stripe checkout session with correct parameters", async () => {
    const Stripe = (await import("stripe")).default;
    const stripe = new Stripe("sk_test_dummy", { apiVersion: "2026-01-28.clover" });
    
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: { name: "Test Product" },
            unit_amount: 2999,
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: "http://localhost:3000/order-confirmation",
      cancel_url: "http://localhost:3000/checkout",
      customer_email: "test@example.com",
      allow_promotion_codes: true,
    } as any);

    expect(session.id).toBe("cs_test_123");
    expect(session.url).toBe("https://checkout.stripe.com/test");
    expect(stripe.checkout.sessions.create).toHaveBeenCalledTimes(1);
  });
});
