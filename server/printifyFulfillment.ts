import { ENV } from "./_core/env";

interface PrintifyLineItem {
  product_id: string;
  variant_id: number;
  quantity: number;
}

interface PrintifyAddress {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  country: string;
  region: string;
  address1: string;
  address2?: string;
  city: string;
  zip: string;
}

interface PrintifyOrderRequest {
  external_id: string;
  line_items: PrintifyLineItem[];
  shipping_method: number;
  send_shipping_notification: boolean;
  address_to: PrintifyAddress;
}

interface PrintifyOrderResponse {
  id: string;
  status: string;
  tracking_number?: string;
  tracking_url?: string;
}

/**
 * Submit an order to Printify for fulfillment
 * @param orderData Order data including line items and shipping address
 * @returns Printify order ID and tracking information
 */
export async function submitOrderToPrintify(
  orderData: {
    orderId: string;
    items: Array<{
      printifyProductId: string;
      printifyVariantId: number;
      quantity: number;
    }>;
    shipping: {
      firstName: string;
      lastName: string;
      email: string;
      phone: string;
      address1: string;
      address2?: string;
      city: string;
      state: string;
      zip: string;
      country: string;
    };
  }
): Promise<PrintifyOrderResponse> {
  const shopId = ENV.printifyShopIdEtsy; // Using Etsy shop ID as default

  const printifyOrder: PrintifyOrderRequest = {
    external_id: orderData.orderId,
    line_items: orderData.items.map(item => ({
      product_id: item.printifyProductId,
      variant_id: item.printifyVariantId,
      quantity: item.quantity,
    })),
    shipping_method: 1, // Standard shipping (adjust as needed)
    send_shipping_notification: true,
    address_to: {
      first_name: orderData.shipping.firstName,
      last_name: orderData.shipping.lastName,
      email: orderData.shipping.email,
      phone: orderData.shipping.phone,
      country: orderData.shipping.country,
      region: orderData.shipping.state,
      address1: orderData.shipping.address1,
      address2: orderData.shipping.address2,
      city: orderData.shipping.city,
      zip: orderData.shipping.zip,
    },
  };

  const response = await fetch(
    `https://api.printify.com/v1/shops/${shopId}/orders.json`,
    {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${ENV.printifyApiToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(printifyOrder),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Printify API error: ${response.status} - ${error}`);
  }

  const result = await response.json();
  return result;
}

/**
 * Get order status from Printify
 * @param printifyOrderId Printify order ID
 * @returns Order status and tracking information
 */
export async function getPrintifyOrderStatus(
  printifyOrderId: string
): Promise<PrintifyOrderResponse> {
  const shopId = ENV.printifyShopIdEtsy;

  const response = await fetch(
    `https://api.printify.com/v1/shops/${shopId}/orders/${printifyOrderId}.json`,
    {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${ENV.printifyApiToken}`,
        "Content-Type": "application/json",
      },
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Printify API error: ${response.status} - ${error}`);
  }

  const result = await response.json();
  return result;
}
