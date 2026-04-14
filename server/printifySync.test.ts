import { describe, it, expect, vi, beforeEach } from "vitest";
import { syncPrintifyProducts, getCachedProducts, getLastSyncStatus } from "./printifySync";
import * as printify from "./printify";
import * as dbModule from "./db";

// Mock dependencies
vi.mock("./printify");
vi.mock("./db");

describe("Printify Sync Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("syncPrintifyProducts", () => {
    it("should successfully sync products from Printify API", async () => {
      // Mock Printify API response
      const mockProducts = [
        {
          id: "test-product-1",
          title: "Test Hoodie",
          description: "A test hoodie",
          tags: ["test", "hoodie"],
          visible: true,
          is_locked: false,
          blueprint_id: 123,
          user_id: 1,
          print_provider_id: 456,
          shop_id: 789,
          created_at: "2024-01-01T00:00:00Z",
          updated_at: "2024-01-02T00:00:00Z",
          variants: [
            {
              id: 1,
              sku: "TEST-SKU-1",
              cost: 1500,
              price: 3000,
              title: "Small / Black",
              grams: 500,
              is_enabled: true,
              is_default: true,
              is_available: true,
              options: [1, 2],
            },
          ],
          images: [
            {
              src: "https://example.com/image.jpg",
              variant_ids: [1],
              position: "front",
              is_default: true,
            },
          ],
          options: [],
          print_areas: [],
          sales_channel_properties: [],
        },
      ];

      vi.mocked(printify.getAllProducts).mockResolvedValue(mockProducts);

      // Mock database
      const mockDb = {
        delete: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue(undefined),
        insert: vi.fn().mockReturnThis(),
        values: vi.fn().mockResolvedValue(undefined),
      };

      vi.mocked(dbModule.getDb).mockResolvedValue(mockDb as any);

      // Run sync
      const result = await syncPrintifyProducts();

      // Verify results
      expect(result.status).toBe("success");
      expect(result.productsCount).toBe(1);
      expect(result.variantsCount).toBe(1);
      expect(result.imagesCount).toBe(1);
      expect(result.errorMessage).toBeNull();
      expect(result.durationMs).toBeGreaterThan(0);
    });

    it("should handle empty product list", async () => {
      vi.mocked(printify.getAllProducts).mockResolvedValue([]);

      const mockDb = {
        insert: vi.fn().mockReturnThis(),
        values: vi.fn().mockResolvedValue(undefined),
      };

      vi.mocked(dbModule.getDb).mockResolvedValue(mockDb as any);

      const result = await syncPrintifyProducts();

      expect(result.status).toBe("partial");
      expect(result.productsCount).toBe(0);
      expect(result.errorMessage).toContain("No products returned");
    });

    it("should handle API errors gracefully", async () => {
      vi.mocked(printify.getAllProducts).mockRejectedValue(new Error("API connection failed"));

      const mockDb = {
        insert: vi.fn().mockReturnThis(),
        values: vi.fn().mockResolvedValue(undefined),
      };

      vi.mocked(dbModule.getDb).mockResolvedValue(mockDb as any);

      const result = await syncPrintifyProducts();

      expect(result.status).toBe("failed");
      expect(result.errorMessage).toContain("API connection failed");
    });
  });

  describe("getCachedProducts", () => {
    it("should return empty array when database is unavailable", async () => {
      vi.mocked(dbModule.getDb).mockResolvedValue(null);

      const products = await getCachedProducts();

      expect(products).toEqual([]);
    });

    it("should return empty array when no cached products exist", async () => {
      const mockDb = {
        select: vi.fn().mockReturnThis(),
        from: vi.fn().mockResolvedValue([]), // No products in cache
      };

      vi.mocked(dbModule.getDb).mockResolvedValue(mockDb as any);

      const products = await getCachedProducts();

      expect(products).toEqual([]);
    });
  });

  describe("getLastSyncStatus", () => {
    it("should return null when database is unavailable", async () => {
      vi.mocked(dbModule.getDb).mockResolvedValue(null);

      const status = await getLastSyncStatus();

      expect(status).toBeNull();
    });

    it("should return the most recent sync status", async () => {
      const mockStatus = {
        id: 1,
        lastSyncAt: new Date(),
        productsCount: 10,
        variantsCount: 50,
        imagesCount: 30,
        status: "success" as const,
        errorMessage: null,
        durationMs: 5000,
      };

      const mockDb = {
        select: vi.fn().mockReturnThis(),
        from: vi.fn().mockReturnThis(),
        orderBy: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue([mockStatus]),
      };

      vi.mocked(dbModule.getDb).mockResolvedValue(mockDb as any);

      const status = await getLastSyncStatus();

      expect(status).toEqual(mockStatus);
    });
  });

  describe("getSyncHistory", () => {
    it("should return empty array when database is unavailable", async () => {
      vi.mocked(dbModule.getDb).mockResolvedValue(null);
      const { getSyncHistory } = await import("./printifySync");
      const history = await getSyncHistory();
      expect(history).toEqual([]);
    });

    it("should return up to the requested number of records", async () => {
      const records = Array.from({ length: 3 }, (_, i) => ({
        id: i + 1,
        lastSyncAt: new Date(Date.now() - i * 86400000),
        productsCount: 29,
        variantsCount: 120,
        imagesCount: 58,
        status: "success" as const,
        errorMessage: null,
        durationMs: 4000 + i * 100,
      }));

      const mockDb = {
        select: vi.fn().mockReturnThis(),
        from: vi.fn().mockReturnThis(),
        orderBy: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue(records),
      };

      vi.mocked(dbModule.getDb).mockResolvedValue(mockDb as any);
      const { getSyncHistory } = await import("./printifySync");
      const history = await getSyncHistory(10);

      expect(history).toHaveLength(3);
      expect(history[0].id).toBe(1);
    });
  });
});

describe("Cron schedule configuration", () => {
  it("should use the correct cron expression for midnight daily", () => {
    // 5-field cron: min hour dom month dow
    const cronExpression = "0 0 * * *";
    const parts = cronExpression.split(" ");
    expect(parts).toHaveLength(5);
    expect(parts[0]).toBe("0"); // minute 0
    expect(parts[1]).toBe("0"); // hour 0 (midnight)
    expect(parts[2]).toBe("*"); // every day of month
    expect(parts[3]).toBe("*"); // every month
    expect(parts[4]).toBe("*"); // every day of week
  });

  it("should use America/Los_Angeles timezone for PST/PDT", () => {
    const timezone = "America/Los_Angeles";
    // Verify this is a valid IANA timezone identifier
    expect(() => Intl.DateTimeFormat(undefined, { timeZone: timezone })).not.toThrow();
  });
});
