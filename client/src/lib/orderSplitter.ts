import type { CartItem } from "@/contexts/CartContext";

export type FulfillmentProvider = "printify" | "slant3d" | "self";

export interface ShipmentGroup {
  provider: FulfillmentProvider;
  label: string;
  items: CartItem[];
  subtotal: number;
  itemCount: number;
  productionTime: string;
  shippingEstimate: string;
  shippingCost: string;
  icon: "package" | "printer" | "hand";
  color: string;
}

const PROVIDER_META: Record<
  FulfillmentProvider,
  {
    label: string;
    productionTime: string;
    shippingEstimate: string;
    shippingCost: string;
    icon: "package" | "printer" | "hand";
    color: string;
  }
> = {
  printify: {
    label: "Printify Apparel",
    productionTime: "2–7 business days",
    shippingEstimate: "5–12 business days",
    shippingCost: "From $4.75",
    icon: "package",
    color: "blue",
  },
  slant3d: {
    label: "Slant 3D Printed",
    productionTime: "1–2 business days",
    shippingEstimate: "4–8 business days",
    shippingCost: "Calculated at checkout",
    icon: "printer",
    color: "purple",
  },
  self: {
    label: "VisionSt48 Studio",
    productionTime: "1–3 business days",
    shippingEstimate: "3–7 business days",
    shippingCost: "Free over $48",
    icon: "hand",
    color: "emerald",
  },
};

/**
 * Detect the fulfillment provider for a cart item based on its title and variant info.
 * Uses the same heuristic as FulfillmentBadge component.
 */
export function detectProvider(item: CartItem): FulfillmentProvider {
  const title = (item.title || "").toLowerCase();
  const variant = (item.variantTitle || "").toLowerCase();
  const combined = `${title} ${variant}`;

  // Slant 3D detection
  if (
    combined.includes("3d print") ||
    combined.includes("slant") ||
    combined.includes("portals") ||
    combined.includes("3d-print") ||
    combined.includes("filament") ||
    combined.includes("pla ")
  ) {
    return "slant3d";
  }

  // Self-fulfilled detection
  if (
    combined.includes("handmade") ||
    combined.includes("in-house") ||
    combined.includes("laser cut") ||
    combined.includes("dtf") ||
    combined.includes("custom order") ||
    combined.includes("studio made")
  ) {
    return "self";
  }

  // Default to Printify (majority of products)
  return "printify";
}

/**
 * Split cart items into shipment groups by fulfillment provider.
 * Returns groups sorted by item count (largest group first).
 */
export function splitOrderByProvider(items: CartItem[]): ShipmentGroup[] {
  const groups = new Map<FulfillmentProvider, CartItem[]>();

  for (const item of items) {
    const provider = detectProvider(item);
    if (!groups.has(provider)) {
      groups.set(provider, []);
    }
    groups.get(provider)!.push(item);
  }

  const shipmentGroups: ShipmentGroup[] = [];

  const providers: FulfillmentProvider[] = Array.from(groups.keys());
  for (const provider of providers) {
    const groupItems = groups.get(provider)!;
    const meta = PROVIDER_META[provider];
    const subtotal = groupItems.reduce(
      (sum: number, item: CartItem) => sum + item.price * item.quantity,
      0
    );
    const itemCount = groupItems.reduce(
      (sum: number, item: CartItem) => sum + item.quantity,
      0
    );

    shipmentGroups.push({
      provider,
      label: meta.label,
      items: groupItems,
      subtotal,
      itemCount,
      productionTime: meta.productionTime,
      shippingEstimate: meta.shippingEstimate,
      shippingCost: meta.shippingCost,
      icon: meta.icon,
      color: meta.color,
    });
  }

  // Sort by item count descending (largest shipment first)
  shipmentGroups.sort((a, b) => b.itemCount - a.itemCount);

  return shipmentGroups;
}

/**
 * Check if the cart has items from multiple fulfillment providers.
 */
export function isMixedProviderCart(items: CartItem[]): boolean {
  const providers = new Set(items.map(detectProvider));
  return providers.size > 1;
}

/**
 * Get a human-readable summary of the shipment split.
 */
export function getShipmentSummary(groups: ShipmentGroup[]): string {
  if (groups.length <= 1) return "";
  return `Your order will ship in ${groups.length} separate packages from different fulfillment partners.`;
}
