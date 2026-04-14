import { describe, expect, it } from "vitest";
import { testConnection, getShops, getProducts, getAllProducts, getShippingInfo } from "./printify";
import { ENV } from "./_core/env";

// These are live integration tests that require a valid PRINTIFY_API_TOKEN.
// They are automatically skipped when the token is not available in the test environment.
const hasToken = !!ENV.printifyApiToken;
const describeIfToken = hasToken ? describe : describe.skip;

describeIfToken("Printify API Integration", () => {
  it("should successfully connect to Printify API", async () => {
    const result = await testConnection();

    expect(result.success).toBe(true);
    expect(result.message).toContain("successful");
    console.log("✓ Printify connection test:", result.debug);
  });

  it("should retrieve shops from Printify account", async () => {
    const shops = await getShops();

    expect(shops).toBeDefined();
    expect(Array.isArray(shops)).toBe(true);
    expect(shops.length).toBeGreaterThan(0);

    console.log(`✓ Found ${shops.length} shop(s):`);
    shops.forEach((shop) => {
      console.log(`  - ${shop.title} (ID: ${shop.id}, Channel: ${shop.sales_channel})`);
    });
  });

  it("should have an Etsy shop configured (primary storefront)", async () => {
    const shops = await getShops();
    const etsyShop = shops.find((s) => s.sales_channel === "etsy");

    expect(etsyShop).toBeDefined();
    expect(etsyShop?.id).toBeGreaterThan(0);
    console.log(`✓ Etsy shop found: ${etsyShop?.title} (ID: ${etsyShop?.id})`);

    // Verify the configured shop ID matches
    const configuredId = Number(ENV.printifyShopIdEtsy);
    expect(configuredId).toBe(etsyShop?.id);
    console.log(`✓ PRINTIFY_SHOP_ID_ETSY matches Etsy shop ID: ${configuredId}`);
  });

  it("should retrieve products from Etsy shop", async () => {
    const shops = await getShops();
    const etsyShop = shops.find((s) => s.sales_channel === "etsy");

    if (!etsyShop) {
      console.log("⚠ No Etsy shop found, skipping product test");
      return;
    }

    const { products, total } = await getProducts(etsyShop.id, { limit: 5 });

    expect(products).toBeDefined();
    expect(Array.isArray(products)).toBe(true);
    expect(total).toBeGreaterThan(0);

    console.log(`✓ Found ${total} total products in Etsy shop`);
    console.log(`  Fetched ${products.length} products for testing:`);
    products.forEach((product) => {
      console.log(`  - ${product.title.substring(0, 60)} (ID: ${product.id})`);
    });
  }, 15_000);

  it("should retrieve all products via getAllProducts (uses Etsy shop)", async () => {
    const products = await getAllProducts();

    expect(Array.isArray(products)).toBe(true);
    expect(products.length).toBeGreaterThan(0);

    // All returned products should be visible with at least one enabled variant
    for (const p of products) {
      expect(p.visible).toBe(true);
      expect(p.variants.some((v) => v.is_enabled)).toBe(true);
    }

    console.log(`✓ getAllProducts returned ${products.length} visible products from Etsy shop`);
  });

  it("should fetch shipping info for a product blueprint", async () => {
    // Use the first product from getAllProducts to get a real blueprint/provider combo
    const products = await getAllProducts();
    expect(products.length).toBeGreaterThan(0);

    const first = products[0];
    expect(first.blueprint_id).toBeGreaterThan(0);
    expect(first.print_provider_id).toBeGreaterThan(0);

    const shipping = await getShippingInfo(first.blueprint_id, first.print_provider_id);

    expect(shipping).not.toBeNull();
    expect(shipping?.handling_time).toBeDefined();
    expect(shipping?.handling_time.value).toBeGreaterThan(0);
    expect(shipping?.profiles).toBeDefined();
    expect(Array.isArray(shipping?.profiles)).toBe(true);
    expect(shipping!.profiles.length).toBeGreaterThan(0);

    console.log(`✓ Shipping info for "${first.title.substring(0, 50)}"`);
    console.log(`  Handling time: ${shipping?.handling_time.value} ${shipping?.handling_time.unit}(s)`);
    const usProfile = shipping?.profiles.find((p) => p.countries.includes("US"));
    if (usProfile) {
      console.log(`  US shipping: $${(usProfile.first_item.cost / 100).toFixed(2)} first item`);
    }
  });

  it("should retrieve products from WooCommerce shop (legacy fallback)", async () => {
    const shops = await getShops();
    const wooShop = shops.find((s) => s.sales_channel === "woocommerce");

    if (!wooShop) {
      console.log("⚠ No WooCommerce shop found, skipping product test");
      return;
    }

    const { products, total } = await getProducts(wooShop.id, { limit: 5 });

    expect(products).toBeDefined();
    expect(Array.isArray(products)).toBe(true);

    console.log(`✓ Found ${total} total products in WooCommerce shop (legacy)`);
    products.forEach((product) => {
      console.log(`  - ${product.title.substring(0, 60)} (ID: ${product.id})`);
    });
  });
});

// Always-run unit tests that don't require a live token
describe("Printify API — Unit Tests", () => {
  it("ENV.printifyShopIdEtsy should be a valid numeric string when token is present", () => {
    if (!hasToken) {
      console.log("⚠ Skipping: PRINTIFY_API_TOKEN not available in test environment");
      return;
    }
    expect(ENV.printifyShopIdEtsy).toBeDefined();
    expect(Number(ENV.printifyShopIdEtsy)).toBeGreaterThan(0);
  });

  it("printify module exports the expected functions", async () => {
    const mod = await import("./printify");
    expect(typeof mod.testConnection).toBe("function");
    expect(typeof mod.getShops).toBe("function");
    expect(typeof mod.getProducts).toBe("function");
    expect(typeof mod.getAllProducts).toBe("function");
    expect(typeof mod.getShippingInfo).toBe("function");
    expect(typeof mod.submitOrderToPrintify).toBe("function");
  });
});
