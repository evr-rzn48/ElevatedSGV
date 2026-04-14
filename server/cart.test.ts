import { describe, it, expect, beforeAll } from "vitest";
import {
  generateAddToCartUrl,
  generateBuyNowUrl,
  generateBulkAddToCartUrl,
  getCartUrl,
  getCheckoutUrl,
  getProductUrl,
} from "./cart";
import { ENV } from "./_core/env";

describe("Cart Service - WooCommerce Integration", () => {
  const testProductId = 123;
  const testVariationId = 456;
  const testSlug = "test-product";

  beforeAll(() => {
    // Ensure WooCommerce URL is configured
    expect(ENV.wooCommerceUrl).toBeTruthy();
  });

  describe("generateAddToCartUrl", () => {
    it("should generate add to cart URL with product ID and quantity", () => {
      const url = generateAddToCartUrl(testProductId, 2);
      expect(url).toContain(ENV.wooCommerceUrl);
      expect(url).toContain(`add-to-cart=${testProductId}`);
      expect(url).toContain("quantity=2");
    });

    it("should default to quantity 1 if not specified", () => {
      const url = generateAddToCartUrl(testProductId);
      expect(url).toContain("quantity=1");
    });

    it("should include variation ID if provided", () => {
      const url = generateAddToCartUrl(testProductId, 1, testVariationId);
      expect(url).toContain(`variation_id=${testVariationId}`);
    });

    it("should not include variation ID if not provided", () => {
      const url = generateAddToCartUrl(testProductId, 1);
      expect(url).not.toContain("variation_id");
    });
  });

  describe("generateBuyNowUrl", () => {
    it("should generate checkout URL with product added", () => {
      const url = generateBuyNowUrl(testProductId, 1);
      expect(url).toContain(ENV.wooCommerceUrl);
      expect(url).toContain("/checkout/");
      expect(url).toContain(`add-to-cart=${testProductId}`);
    });

    it("should include variation ID in buy now URL", () => {
      const url = generateBuyNowUrl(testProductId, 1, testVariationId);
      expect(url).toContain(`variation_id=${testVariationId}`);
    });
  });

  describe("generateBulkAddToCartUrl", () => {
    it("should generate URL for multiple products", () => {
      const items = [
        { productId: 123, quantity: 2 },
        { productId: 456, quantity: 1 },
      ];
      const url = generateBulkAddToCartUrl(items);
      
      expect(url).toMatch(/^https?:\/\//);
      // Brackets are URL-encoded as %5B and %5D
      expect(url).toMatch(/add-to-cart%5B0%5D=123/);
      expect(url).toMatch(/quantity%5B0%5D=2/);
      expect(url).toMatch(/add-to-cart%5B1%5D=456/);
      expect(url).toMatch(/quantity%5B1%5D=1/);
    });

    it("should include variation IDs in bulk cart URL", () => {
      const items = [
        { productId: 123, quantity: 1, variationId: 789 },
      ];
      const url = generateBulkAddToCartUrl(items);
      
      // Brackets are URL-encoded
      expect(url).toMatch(/variation_id%5B0%5D=789/);
    });

    it("should handle empty items array", () => {
      const url = generateBulkAddToCartUrl([]);
      expect(url).toContain(ENV.wooCommerceUrl);
    });
  });

  describe("getCartUrl", () => {
    it("should return WooCommerce cart URL", () => {
      const url = getCartUrl();
      expect(url).toMatch(/^https?:\/\//);
      expect(url).toContain("/cart");
    });
  });

  describe("getCheckoutUrl", () => {
    it("should return WooCommerce checkout URL", () => {
      const url = getCheckoutUrl();
      expect(url).toMatch(/^https?:\/\//);
      expect(url).toContain("/checkout");
    });
  });

  describe("getProductUrl", () => {
    it("should return WooCommerce product page URL", () => {
      const url = getProductUrl(testSlug);
      expect(url).toMatch(/^https?:\/\//);
      expect(url).toContain(`/product/${testSlug}`);
    });
  });

  describe("URL Format Validation", () => {
    it("should generate valid URLs without double slashes", () => {
      const urls = [
        generateAddToCartUrl(testProductId),
        generateBuyNowUrl(testProductId),
        getCartUrl(),
        getCheckoutUrl(),
        getProductUrl(testSlug),
      ];

      urls.forEach(url => {
        // Should not have double slashes except in http://
        const withoutProtocol = url.replace(/^https?:\/\//, "");
        expect(withoutProtocol).not.toMatch(/\/\//);
      });
    });

    it("should generate URLs starting with the base URL", () => {
      const urls = [
        generateAddToCartUrl(testProductId),
        generateBuyNowUrl(testProductId),
        generateBulkAddToCartUrl([{ productId: testProductId, quantity: 1 }]),
        getCartUrl(),
        getCheckoutUrl(),
        getProductUrl(testSlug),
      ];

      urls.forEach(url => {
        expect(url).toMatch(/^https?:\/\//);
        expect(url).toContain(ENV.wooCommerceUrl.replace(/^https?:\/\//, ""));
      });
    });
  });
});
