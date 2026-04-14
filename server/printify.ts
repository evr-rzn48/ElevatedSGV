import axios from "axios";
import { ENV } from "./_core/env";

/**
 * Printify API client for fetching products, orders, and catalog
 * Uses Bearer token authentication
 */

const printifyClient = axios.create({
  baseURL: "https://api.printify.com/v1",
  headers: {
    Authorization: `Bearer ${ENV.printifyApiToken}`,
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

export interface PrintifyProduct {
  id: string;
  title: string;
  description: string;
  tags: string[];
  options: Array<{
    name: string;
    type: string;
    values: Array<{
      id: number;
      title: string;
      colors?: string[];
    }>;
  }>;
  variants: Array<{
    id: number;
    sku: string;
    cost: number;
    price: number;
    title: string;
    grams: number;
    is_enabled: boolean;
    is_default: boolean;
    is_available: boolean;
    options: number[];
  }>;
  images: Array<{
    src: string;
    variant_ids: number[];
    position: string;
    is_default: boolean;
  }>;
  created_at: string;
  updated_at: string;
  visible: boolean;
  is_locked: boolean;
  blueprint_id: number;
  user_id: number;
  shop_id: number;
  print_provider_id: number;
  print_areas: Array<{
    variant_ids: number[];
    placeholders: Array<{
      position: string;
      images: Array<{
        id: string;
        name: string;
        type: string;
        height: number;
        width: number;
        x: number;
        y: number;
        scale: number;
        angle: number;
      }>;
    }>;
  }>;
  sales_channel_properties: unknown[];
  // Shipping data from Printify catalog API (populated during sync)
  shipping_data?: {
    handling_time: { value: number; unit: string };
    profiles: Array<{
      variant_ids: number[];
      first_item: { cost: number; currency: string };
      additional_items: { cost: number; currency: string };
      countries: string[];
    }>;
  } | null;
  production_time_days?: number | null;
}

export interface PrintifyShop {
  id: number;
  title: string;
  sales_channel: string;
}

export interface ProductsQueryParams {
  page?: number;
  limit?: number;
}

/**
 * Fetch all shops in the Printify account
 */
export async function getShops(): Promise<PrintifyShop[]> {
  const response = await printifyClient.get<PrintifyShop[]>("/shops.json");
  return response.data;
}

/**
 * Fetch products from a specific shop
 */
export async function getProducts(
  shopId: number,
  params: ProductsQueryParams = {}
): Promise<{
  products: PrintifyProduct[];
  currentPage: number;
  lastPage: number;
  total: number;
}> {
  const response = await printifyClient.get<{
    current_page: number;
    data: PrintifyProduct[];
    first_page_url: string;
    from: number;
    last_page: number;
    last_page_url: string;
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number;
    total: number;
  }>(`/shops/${shopId}/products.json`, {
    params: {
      page: params.page || 1,
      limit: params.limit || 10,
    },
  });

  return {
    products: response.data.data,
    currentPage: response.data.current_page,
    lastPage: response.data.last_page,
    total: response.data.total,
  };
}

/**
 * Fetch a single product by ID
 */
export async function getProduct(
  shopId: number,
  productId: string
): Promise<PrintifyProduct> {
  const response = await printifyClient.get<PrintifyProduct>(
    `/shops/${shopId}/products/${productId}.json`
  );
  return response.data;
}

/**
 * Fetch products from all shops
 * Only returns visible (published) products with enabled variants
 */
export async function getAllProducts(
  params: ProductsQueryParams = {}
): Promise<PrintifyProduct[]> {
  // Use the Etsy shop (primary storefront) to unify website and Etsy catalog
  // Falls back to WooCommerce shop if Etsy shop ID is not configured
  const shopId = Number(ENV.printifyShopIdEtsy) || Number(ENV.printifyShopIdWooCommerce);
  if (!shopId) {
    console.error("[Printify] Neither PRINTIFY_SHOP_ID_ETSY nor PRINTIFY_SHOP_ID_WOOCOMMERCE is configured");
    return [];
  }

  const allProducts: PrintifyProduct[] = [];
  const pageSize = 50; // Etsy/Printify max per page
  let currentPage = 1;

  try {
    // Paginate through all pages
    while (true) {
      const { products, lastPage } = await getProducts(shopId, {
        page: currentPage,
        limit: pageSize,
      });

      // Filter for visible products with at least one enabled variant
      const visible = products.filter(product => {
        if (!product.visible) return false;
        return product.variants.some(v => v.is_enabled);
      });
      allProducts.push(...visible);

      if (currentPage >= lastPage) break;
      currentPage++;
    }

    console.log(`[Printify] Fetched ${allProducts.length} products from shop ${shopId} (${currentPage} page(s))`);
    return allProducts;
  } catch (error) {
    console.error(`[Printify] Failed to fetch products from shop ${shopId}:`, error);
    return allProducts; // Return whatever was fetched before the error
  }
}

/**
 * Shipping profile from Printify catalog API
 */
export interface PrintifyShippingData {
  handling_time: { value: number; unit: string };
  profiles: Array<{
    variant_ids: number[];
    first_item: { cost: number; currency: string };
    additional_items: { cost: number; currency: string };
    countries: string[];
  }>;
}

/**
 * Fetch shipping info for a product from Printify catalog API
 * Returns handling time and shipping profiles by country/variant
 */
export async function getShippingInfo(
  blueprintId: number,
  printProviderId: number
): Promise<PrintifyShippingData | null> {
  try {
    const response = await printifyClient.get<PrintifyShippingData>(
      `/catalog/blueprints/${blueprintId}/print_providers/${printProviderId}/shipping.json`
    );
    return response.data;
  } catch (error) {
    console.error(`[Printify] Failed to fetch shipping for blueprint ${blueprintId}:`, error);
    return null;
  }
}

/**
 * Test Printify API connection
 */
export async function testConnection(): Promise<{
  success: boolean;
  message: string;
  debug?: string;
}> {
  if (!ENV.printifyApiToken) {
    return {
      success: false,
      message: "Printify API token not configured",
      debug: "PRINTIFY_API_TOKEN environment variable is empty",
    };
  }

  try {
    const shops = await getShops();
    return {
      success: true,
      message: "Printify connection successful",
      debug: `Connected to Printify, found ${shops.length} shop(s): ${shops.map((s) => s.title).join(", ")}`,
    };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 401) {
        return {
          success: false,
          message: "Invalid Printify API token",
          debug: `401 Unauthorized from Printify API`,
        };
      }
      if (error.response?.status === 403) {
        return {
          success: false,
          message: "Printify API access forbidden - check token permissions",
          debug: `403 Forbidden from Printify API`,
        };
      }
      return {
        success: false,
        message: `Printify API error: ${error.message}`,
        debug: `Error: ${error.code || error.response?.status} - ${error.message}`,
      };
    }
    const errorMessage =
      error instanceof Error ? error.message : String(error);
    return {
      success: false,
      message: "Unknown error connecting to Printify",
      debug: errorMessage,
    };
  }
}

// ─── Order Submission ────────────────────────────────────────────────────────

/**
 * A single line item for a Printify order.
 * variant_id must be the Printify variant ID (numeric), not the Stripe/cart ID.
 */
export interface PrintifyOrderLineItem {
  product_id: string;
  variant_id: number;
  quantity: number;
}

/**
 * Shipping address in Printify format.
 */
export interface PrintifyAddress {
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  country: string; // ISO 3166-1 alpha-2 (e.g. "US")
  region: string;  // State/province code (e.g. "CA")
  address1: string;
  address2?: string;
  city: string;
  zip: string;
}

/**
 * Payload for creating a Printify order.
 */
export interface PrintifyCreateOrderPayload {
  external_id: string;       // Your internal order number for idempotency
  label?: string;            // Human-readable label shown in Printify dashboard
  line_items: PrintifyOrderLineItem[];
  shipping_method: number;   // 1 = standard, 2 = priority, 3 = express
  is_printify_express?: boolean;
  is_economy_shipping?: boolean;
  send_shipping_notification: boolean;
  address_to: PrintifyAddress;
}

/**
 * Response from Printify when an order is created.
 */
export interface PrintifyOrderResponse {
  id: string;
  status: string;
  external_id: string;
  line_items: Array<{
    product_id: string;
    variant_id: number;
    quantity: number;
    status: string;
  }>;
  address_to: PrintifyAddress;
  created_at: string;
  updated_at: string;
}

/**
 * Result of a Printify order submission attempt.
 */
export interface PrintifySubmissionResult {
  success: boolean;
  printifyOrderId?: string;
  error?: string;
}

/**
 * Parse a full name into first/last components.
 * Handles single-word names by using the full name as first_name.
 */
function parseName(fullName: string): { first_name: string; last_name: string } {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) return { first_name: parts[0], last_name: "" };
  const last_name = parts.pop()!;
  return { first_name: parts.join(" "), last_name };
}

/**
 * Submit a completed order to Printify for fulfillment via the Etsy shop.
 *
 * @param orderNumber  - Internal order number (used as external_id for idempotency)
 * @param customerName - Full name of the customer
 * @param customerEmail - Customer email for shipping notifications
 * @param shippingAddress - Shipping address fields from the order
 * @param items - Cart items parsed from the order's JSON items field
 * @returns PrintifySubmissionResult with success flag and Printify order ID or error
 */
export async function submitOrderToPrintify(params: {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: {
    address1: string;
    address2?: string | null;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  items: Array<{
    productId: string;
    variantId: number;
    quantity: number;
  }>;
}): Promise<PrintifySubmissionResult> {
  const shopId = Number(ENV.printifyShopIdEtsy) || Number(ENV.printifyShopIdWooCommerce);
  if (!shopId) {
    return { success: false, error: "Printify shop ID not configured" };
  }

  if (!ENV.printifyApiToken) {
    return { success: false, error: "Printify API token not configured" };
  }

  if (params.items.length === 0) {
    return { success: false, error: "No line items to submit" };
  }

  const { first_name, last_name } = parseName(params.customerName);

  const payload: PrintifyCreateOrderPayload = {
    external_id: params.orderNumber,
    label: `VisionSt48 Order ${params.orderNumber}`,
    line_items: params.items.map((item) => ({
      product_id: item.productId,
      variant_id: item.variantId,
      quantity: item.quantity,
    })),
    shipping_method: 1, // Standard shipping
    send_shipping_notification: true,
    address_to: {
      first_name,
      last_name,
      email: params.customerEmail,
      country: params.shippingAddress.country,
      region: params.shippingAddress.state,
      address1: params.shippingAddress.address1,
      address2: params.shippingAddress.address2 || undefined,
      city: params.shippingAddress.city,
      zip: params.shippingAddress.zip,
    },
  };

  try {
    console.log(`[Printify] Submitting order ${params.orderNumber} to shop ${shopId}`);
    const response = await printifyClient.post<PrintifyOrderResponse>(
      `/shops/${shopId}/orders.json`,
      payload
    );

    const printifyOrderId = response.data.id;
    console.log(`[Printify] Order ${params.orderNumber} submitted successfully → Printify ID: ${printifyOrderId}`);

    return { success: true, printifyOrderId };
  } catch (error: any) {
    const status = error?.response?.status;
    const detail = error?.response?.data?.message || error?.response?.data?.error || error?.message || "Unknown error";

    // 422 = validation error (e.g. variant not found, address issue)
    // 409 = duplicate order (external_id already used — idempotent, treat as success)
    if (status === 409) {
      const existingId = error?.response?.data?.id;
      console.warn(`[Printify] Order ${params.orderNumber} already exists in Printify (409). Treating as success.`);
      return { success: true, printifyOrderId: existingId || "duplicate" };
    }

    const errorMessage = `[${status || "ERR"}] ${detail}`;
    console.error(`[Printify] Failed to submit order ${params.orderNumber}: ${errorMessage}`);
    return { success: false, error: errorMessage };
  }
}
