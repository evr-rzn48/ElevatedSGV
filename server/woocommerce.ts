import axios from "axios";
import { ENV } from "./_core/env";

/**
 * WooCommerce API client for fetching products and categories
 * Uses Basic Auth with consumer key/secret
 */

// Ensure URL has protocol
const getWooCommerceBaseUrl = () => {
  let url = ENV.wooCommerceUrl;
  if (url && !url.startsWith("http://") && !url.startsWith("https://")) {
    url = `https://${url}`;
  }
  return `${url}/wp-json/wc/v3`;
};

const wooCommerceClient = axios.create({
  baseURL: getWooCommerceBaseUrl(),
  auth: {
    username: ENV.wooCommerceConsumerKey,
    password: ENV.wooCommerceConsumerSecret,
  },
  timeout: 15000,
});

export interface WooProduct {
  id: number;
  name: string;
  slug: string;
  permalink: string;
  type: string;
  status: string;
  featured: boolean;
  description: string;
  short_description: string;
  sku: string;
  price: string;
  regular_price: string;
  sale_price: string;
  on_sale: boolean;
  stock_status: "instock" | "outofstock" | "onbackorder";
  stock_quantity: number | null;
  manage_stock: boolean;
  categories: Array<{
    id: number;
    name: string;
    slug: string;
  }>;
  tags: Array<{
    id: number;
    name: string;
    slug: string;
  }>;
  images: Array<{
    id: number;
    src: string;
    name: string;
    alt: string;
  }>;
  attributes: Array<{
    id: number;
    name: string;
    options: string[];
  }>;
}

export interface WooCategory {
  id: number;
  name: string;
  slug: string;
  parent: number;
  description: string;
  display: string;
  image: {
    id: number;
    src: string;
    name: string;
    alt: string;
  } | null;
  count: number;
}

export interface ProductsQueryParams {
  page?: number;
  per_page?: number;
  category?: number;
  tag?: string;
  status?: string;
  featured?: boolean;
  on_sale?: boolean;
  orderby?: string;
  order?: "asc" | "desc";
  search?: string;
}

/**
 * Fetch products from WooCommerce
 */
export async function getProducts(params: ProductsQueryParams = {}): Promise<{
  products: WooProduct[];
  total: number;
  totalPages: number;
}> {
  const response = await wooCommerceClient.get<WooProduct[]>("/products", {
    params: {
      page: params.page || 1,
      per_page: params.per_page || 12,
      status: params.status || "publish",
      ...params,
    },
  });

  return {
    products: response.data,
    total: parseInt(response.headers["x-wp-total"] || "0", 10),
    totalPages: parseInt(response.headers["x-wp-totalpages"] || "0", 10),
  };
}

/**
 * Fetch a single product by ID
 */
export async function getProduct(id: number): Promise<WooProduct> {
  const response = await wooCommerceClient.get<WooProduct>(`/products/${id}`);
  return response.data;
}

/**
 * Fetch product categories
 */
export async function getCategories(): Promise<WooCategory[]> {
  const response = await wooCommerceClient.get<WooCategory[]>(
    "/products/categories",
    {
      params: {
        per_page: 100,
        hide_empty: true,
      },
    }
  );
  return response.data;
}

/**
 * Fetch products by category slug
 */
export async function getProductsByCategory(
  categorySlug: string,
  params: Omit<ProductsQueryParams, "category"> = {}
): Promise<{
  products: WooProduct[];
  total: number;
  totalPages: number;
}> {
  // First get the category ID from slug
  const categories = await getCategories();
  const category = categories.find((c) => c.slug === categorySlug);

  if (!category) {
    return { products: [], total: 0, totalPages: 0 };
  }

  return getProducts({ ...params, category: category.id });
}

/**
 * Fetch product variations for a variable product
 */
export async function getProductVariations(productId: number): Promise<Array<{
  id: number;
  sku: string;
  price: string;
  regular_price: string;
  sale_price: string;
  on_sale: boolean;
  stock_status: "instock" | "outofstock" | "onbackorder";
  stock_quantity: number | null;
  manage_stock: boolean;
  attributes: Array<{
    id: number;
    name: string;
    option: string;
  }>;
}>> {
  const response = await wooCommerceClient.get(`/products/${productId}/variations`, {
    params: {
      per_page: 100,
    },
  });
  return response.data;
}

/**
 * Test WooCommerce connection
 */
export async function testConnection(): Promise<{
  success: boolean;
  message: string;
  debug?: string;
}> {
  // Check if credentials are configured
  if (!ENV.wooCommerceUrl) {
    return {
      success: false,
      message: "WooCommerce URL not configured",
      debug: "WOOCOMMERCE_URL environment variable is empty",
    };
  }
  if (!ENV.wooCommerceConsumerKey || !ENV.wooCommerceConsumerSecret) {
    return {
      success: false,
      message: "WooCommerce API credentials not configured",
      debug: "WOOCOMMERCE_CONSUMER_KEY or WOOCOMMERCE_CONSUMER_SECRET is empty",
    };
  }

  try {
    // Try to fetch a simple endpoint - products with limit 1
    const response = await wooCommerceClient.get("/products", {
      params: { per_page: 1 },
    });
    return {
      success: true,
      message: "WooCommerce connection successful",
      debug: `Connected to ${ENV.wooCommerceUrl}, found ${response.headers["x-wp-total"] || "unknown"} products`,
    };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 401) {
        return {
          success: false,
          message: "Invalid WooCommerce API credentials",
          debug: `401 Unauthorized from ${ENV.wooCommerceUrl}`,
        };
      }
      if (error.response?.status === 403) {
        return {
          success: false,
          message: "WooCommerce API access forbidden - check API key permissions",
          debug: `403 Forbidden from ${ENV.wooCommerceUrl}`,
        };
      }
      if (error.code === "ECONNREFUSED" || error.code === "ENOTFOUND") {
        return {
          success: false,
          message: "Cannot connect to WooCommerce store URL",
          debug: `Connection failed to ${ENV.wooCommerceUrl}: ${error.code}`,
        };
      }
      return {
        success: false,
        message: `WooCommerce API error: ${error.message}`,
        debug: `Error: ${error.code || error.response?.status} - ${error.message}`,
      };
    }
    const errorMessage = error instanceof Error ? error.message : String(error);
    return {
      success: false,
      message: "Unknown error connecting to WooCommerce",
      debug: errorMessage,
    };
  }
}
