import { describe, expect, it } from "vitest";
import { testConnection } from "./woocommerce";

describe("WooCommerce Integration", () => {
  it("should successfully connect to WooCommerce API with provided credentials", async () => {
    const result = await testConnection();
    
    // Log the actual result for debugging
    console.log("WooCommerce connection result:", result);
    
    expect(result.success).toBe(true);
    expect(result.message).toBe("WooCommerce connection successful");
  }, 20000); // 20 second timeout for API call
});
