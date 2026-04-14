import { describe, expect, it } from "vitest";
import { getProducts, getCategories } from "./woocommerce";

describe("Products API", () => {
  it("should fetch products with correct structure", async () => {
    const result = await getProducts({ per_page: 3 });
    
    console.log("Products result:", JSON.stringify(result, null, 2));
    
    // API must return a valid structure regardless of product count
    expect(result.products).toBeDefined();
    expect(Array.isArray(result.products)).toBe(true);
    expect(typeof result.total).toBe("number");
    expect(typeof result.totalPages).toBe("number");

    console.log(`✅ WooCommerce API returned ${result.total} products (store may be empty)`);

    // Only validate product shape if products exist
    if (result.products.length > 0) {
      const product = result.products[0];
      console.log("First product:", JSON.stringify(product, null, 2));
      
      expect(product.id).toBeDefined();
      expect(product.name).toBeDefined();
      expect(typeof product.name).toBe("string");
      expect(product.price).toBeDefined();
      expect(product.images).toBeDefined();
      expect(Array.isArray(product.images)).toBe(true);
    } else {
      console.log("ℹ️  No products published yet — skipping product shape validation");
    }
  }, 30000);

  it("should fetch categories", async () => {
    const categories = await getCategories();

    console.log("Categories:", JSON.stringify(categories, null, 2));

    expect(Array.isArray(categories)).toBe(true);
    console.log(`✅ WooCommerce API returned ${categories.length} categories`);
  }, 30000);
});
