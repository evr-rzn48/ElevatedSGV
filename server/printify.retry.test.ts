/**
 * Tests for the Retry Printify Submission logic.
 *
 * These tests validate the business rules that govern when a retry is allowed
 * and how the retry procedure maps order data to Printify line items.
 * They do NOT make real API calls.
 */
import { describe, expect, it } from "vitest";

// ── Business rule helpers (mirrors the logic in routers.ts) ──────────────────

/**
 * Determines whether a retry is allowed for a given order state.
 * Mirrors the `shouldShowRetry` logic in AdminOrders.tsx and the guard
 * in the `retryPrintifySubmission` procedure.
 */
function canRetry(order: {
  paymentStatus: string;
  printifyOrderId?: string | null;
  printifySubmissionStatus?: string | null;
}): { allowed: boolean; reason?: string } {
  if (order.paymentStatus !== "paid") {
    return { allowed: false, reason: "Only paid orders can be retried" };
  }
  if (order.printifyOrderId && order.printifySubmissionStatus === "submitted") {
    return { allowed: false, reason: "Order already successfully submitted" };
  }
  return { allowed: true };
}

/**
 * Maps raw cart items to Printify-compatible line items.
 * Mirrors the filter+map logic in the `retryPrintifySubmission` procedure.
 */
function mapCartItemsToLineItems(
  cartItems: any[]
): Array<{ productId: string; variantId: number; quantity: number }> {
  return cartItems
    .filter((item: any) => item.productId && item.variantId)
    .map((item: any) => ({
      productId: String(item.productId),
      variantId: Number(item.variantId),
      quantity: Number(item.quantity) || 1,
    }));
}

// ── canRetry tests ────────────────────────────────────────────────────────────

describe("canRetry business rules", () => {
  it("allows retry when submission previously failed", () => {
    const result = canRetry({
      paymentStatus: "paid",
      printifyOrderId: null,
      printifySubmissionStatus: "failed",
    });
    expect(result.allowed).toBe(true);
  });

  it("allows retry when submission was skipped", () => {
    const result = canRetry({
      paymentStatus: "paid",
      printifyOrderId: null,
      printifySubmissionStatus: "skipped",
    });
    expect(result.allowed).toBe(true);
  });

  it("allows retry when paid but no submission attempt was made", () => {
    const result = canRetry({
      paymentStatus: "paid",
      printifyOrderId: null,
      printifySubmissionStatus: null,
    });
    expect(result.allowed).toBe(true);
  });

  it("blocks retry when order is not paid", () => {
    const result = canRetry({
      paymentStatus: "pending",
      printifyOrderId: null,
      printifySubmissionStatus: "failed",
    });
    expect(result.allowed).toBe(false);
    expect(result.reason).toContain("paid");
  });

  it("blocks retry when order was already successfully submitted", () => {
    const result = canRetry({
      paymentStatus: "paid",
      printifyOrderId: "printify-abc-123",
      printifySubmissionStatus: "submitted",
    });
    expect(result.allowed).toBe(false);
    expect(result.reason).toContain("already successfully submitted");
  });

  it("allows retry when printifyOrderId exists but status is failed (e.g. partial failure)", () => {
    // Edge case: ID was set but status was later updated to failed
    const result = canRetry({
      paymentStatus: "paid",
      printifyOrderId: "printify-partial-id",
      printifySubmissionStatus: "failed",
    });
    expect(result.allowed).toBe(true);
  });
});

// ── mapCartItemsToLineItems tests ─────────────────────────────────────────────

describe("mapCartItemsToLineItems", () => {
  it("maps valid Printify items correctly", () => {
    const items = [
      { productId: "abc123", variantId: 12345, quantity: 2, name: "Hoodie" },
      { productId: "def456", variantId: 67890, quantity: 1, name: "Tee" },
    ];
    const result = mapCartItemsToLineItems(items);
    expect(result).toHaveLength(2);
    expect(result[0]).toEqual({ productId: "abc123", variantId: 12345, quantity: 2 });
    expect(result[1]).toEqual({ productId: "def456", variantId: 67890, quantity: 1 });
  });

  it("filters out items without productId or variantId", () => {
    const items = [
      { productId: "abc123", variantId: 12345, quantity: 1, name: "Hoodie" },
      { name: "Gift Card", quantity: 1, price: 1000 }, // no productId/variantId
      { productId: "xyz789", name: "Mystery Item", quantity: 1 }, // no variantId
    ];
    const result = mapCartItemsToLineItems(items);
    expect(result).toHaveLength(1);
    expect(result[0].productId).toBe("abc123");
  });

  it("returns empty array when all items lack Printify IDs", () => {
    const items = [
      { name: "Gift Card", quantity: 1 },
      { name: "Discount", quantity: 1 },
    ];
    const result = mapCartItemsToLineItems(items);
    expect(result).toHaveLength(0);
  });

  it("coerces string variantId to number", () => {
    const items = [{ productId: "abc123", variantId: "99999", quantity: 1 }];
    const result = mapCartItemsToLineItems(items);
    expect(typeof result[0].variantId).toBe("number");
    expect(result[0].variantId).toBe(99999);
  });

  it("defaults quantity to 1 when missing or zero", () => {
    const items = [
      { productId: "abc123", variantId: 12345, quantity: 0 },
      { productId: "def456", variantId: 67890 },
    ];
    const result = mapCartItemsToLineItems(items);
    expect(result[0].quantity).toBe(1);
    expect(result[1].quantity).toBe(1);
  });

  it("coerces numeric productId to string", () => {
    const items = [{ productId: 123456, variantId: 789, quantity: 1 }];
    const result = mapCartItemsToLineItems(items);
    expect(typeof result[0].productId).toBe("string");
    expect(result[0].productId).toBe("123456");
  });
});

// ── Integration: full retry flow simulation ───────────────────────────────────

describe("retry flow simulation", () => {
  it("correctly processes a failed order for retry", () => {
    const failedOrder = {
      id: 42,
      orderNumber: "VST48-2026-0042",
      paymentStatus: "paid" as const,
      printifyOrderId: null,
      printifySubmissionStatus: "failed",
      printifySubmissionError: "[422] Variant not found",
      customerName: "Jane Doe",
      customerEmail: "jane@example.com",
      shippingAddress1: "123 Main St",
      shippingCity: "Los Angeles",
      shippingState: "CA",
      shippingZip: "90001",
      shippingCountry: "US",
      items: JSON.stringify([
        { productId: "abc123", variantId: 12345, quantity: 1, name: "Hoodie", price: 4848 },
      ]),
    };

    // Step 1: Check if retry is allowed
    const retryCheck = canRetry(failedOrder);
    expect(retryCheck.allowed).toBe(true);

    // Step 2: Parse and map items
    const cartItems = JSON.parse(failedOrder.items);
    const lineItems = mapCartItemsToLineItems(cartItems);
    expect(lineItems).toHaveLength(1);
    expect(lineItems[0]).toEqual({ productId: "abc123", variantId: 12345, quantity: 1 });

    // Step 3: Verify the submission payload would be valid
    expect(failedOrder.orderNumber).toBeTruthy();
    expect(failedOrder.shippingCountry).toBe("US");
    expect(lineItems.length).toBeGreaterThan(0);
  });

  it("rejects retry for a successfully submitted order", () => {
    const submittedOrder = {
      paymentStatus: "paid" as const,
      printifyOrderId: "printify-success-id",
      printifySubmissionStatus: "submitted",
    };

    const retryCheck = canRetry(submittedOrder);
    expect(retryCheck.allowed).toBe(false);
  });
});
