import { ENV } from "./_core/env";

/**
 * Cart Service for WooCommerce Integration
 * 
 * Generates URLs for adding products to WooCommerce cart and redirecting to checkout.
 * The cart state is managed by WooCommerce, not the React app.
 */

export interface CartItem {
  productId: number;
  quantity: number;
  variationId?: number;
}

/**
 * Ensure WooCommerce URL has protocol prefix
 */
function getWooCommerceBaseUrl(): string {
  let url = ENV.wooCommerceUrl;
  if (url && !url.startsWith("http://") && !url.startsWith("https://")) {
    url = `https://${url}`;
  }
  return url;
}

/**
 * Generate WooCommerce "Add to Cart" URL
 * This URL will add the product to the WooCommerce cart and redirect to the cart page
 */
export function generateAddToCartUrl(productId: number, quantity: number = 1, variationId?: number): string {
  const baseUrl = getWooCommerceBaseUrl();
  const params = new URLSearchParams({
    'add-to-cart': productId.toString(),
    quantity: quantity.toString(),
  });

  if (variationId) {
    params.append('variation_id', variationId.toString());
  }

  return `${baseUrl}/?${params.toString()}`;
}

/**
 * Generate WooCommerce cart URL
 */
export function getCartUrl(): string {
  return `${getWooCommerceBaseUrl()}/cart`;
}

/**
 * Generate WooCommerce checkout URL
 */
export function getCheckoutUrl(): string {
  return `${getWooCommerceBaseUrl()}/checkout`;
}

/**
 * Generate WooCommerce product page URL
 */
export function getProductUrl(slug: string): string {
  return `${getWooCommerceBaseUrl()}/product/${slug}`;
}

/**
 * Generate bulk add to cart URL (multiple products at once)
 * This creates a URL that adds multiple products to cart in one action
 */
export function generateBulkAddToCartUrl(items: CartItem[]): string {
  const baseUrl = getWooCommerceBaseUrl();
  const params = new URLSearchParams();

  items.forEach((item, index) => {
    params.append(`add-to-cart[${index}]`, item.productId.toString());
    params.append(`quantity[${index}]`, item.quantity.toString());
    if (item.variationId) {
      params.append(`variation_id[${index}]`, item.variationId.toString());
    }
  });

  return `${baseUrl}/?${params.toString()}`;
}

/**
 * Generate "Buy Now" URL (add to cart and redirect to checkout)
 */
export function generateBuyNowUrl(productId: number, quantity: number = 1, variationId?: number): string {
  const baseUrl = getWooCommerceBaseUrl();
  const params = new URLSearchParams({
    'add-to-cart': productId.toString(),
    quantity: quantity.toString(),
  });

  if (variationId) {
    params.append('variation_id', variationId.toString());
  }

  // WooCommerce will redirect to checkout if we append this parameter
  return `${baseUrl}/checkout/?${params.toString()}`;
}
