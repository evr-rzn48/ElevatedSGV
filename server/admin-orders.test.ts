import { describe, it, expect } from "vitest";
import * as db from "./db";

describe("Admin Order Management", () => {
  it("should fetch all orders with pagination", async () => {
    const result = await db.getAllOrders({ page: 1, limit: 20 });
    
    expect(result).toHaveProperty("orders");
    expect(result).toHaveProperty("total");
    expect(result).toHaveProperty("page");
    expect(result).toHaveProperty("totalPages");
    expect(Array.isArray(result.orders)).toBe(true);
    expect(result.page).toBe(1);
  });

  it("should filter orders by payment status", async () => {
    const result = await db.getAllOrders({
      page: 1,
      limit: 20,
      paymentStatus: "paid",
    });
    
    expect(result).toHaveProperty("orders");
    expect(Array.isArray(result.orders)).toBe(true);
    
    // All returned orders should have paid status
    result.orders.forEach((order) => {
      expect(order.paymentStatus).toBe("paid");
    });
  });

  it("should filter orders by order status", async () => {
    const result = await db.getAllOrders({
      page: 1,
      limit: 20,
      status: "pending",
    });
    
    expect(result).toHaveProperty("orders");
    expect(Array.isArray(result.orders)).toBe(true);
    
    // All returned orders should have pending status
    result.orders.forEach((order) => {
      expect(order.status).toBe("pending");
    });
  });

  it("should handle pagination correctly", async () => {
    const page1 = await db.getAllOrders({ page: 1, limit: 5 });
    const page2 = await db.getAllOrders({ page: 2, limit: 5 });
    
    expect(page1.page).toBe(1);
    expect(page2.page).toBe(2);
    
    // If there are enough orders, page 2 should have different orders than page 1
    if (page1.total > 5) {
      const page1Ids = page1.orders.map((o) => o.id);
      const page2Ids = page2.orders.map((o) => o.id);
      
      // No overlap between page 1 and page 2
      const overlap = page1Ids.filter((id) => page2Ids.includes(id));
      expect(overlap.length).toBe(0);
    }
  });

  it("should calculate total pages correctly", async () => {
    const limit = 10;
    const result = await db.getAllOrders({ page: 1, limit });
    
    const expectedTotalPages = Math.ceil(result.total / limit);
    expect(result.totalPages).toBe(expectedTotalPages);
  });

  it("should handle empty results gracefully", async () => {
    // Filter by a status that likely doesn't exist
    const result = await db.getAllOrders({
      page: 1,
      limit: 20,
      paymentStatus: "refunded",
      status: "cancelled",
    });
    
    expect(result).toHaveProperty("orders");
    expect(Array.isArray(result.orders)).toBe(true);
    expect(result.total).toBeGreaterThanOrEqual(0);
  });
});
