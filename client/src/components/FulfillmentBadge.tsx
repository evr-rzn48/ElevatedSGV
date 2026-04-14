import { Package, Printer, Truck } from "lucide-react";

export type FulfillmentProvider = "printify" | "slant3d" | "self";

interface FulfillmentBadgeProps {
  provider: FulfillmentProvider;
  size?: "sm" | "md";
  showLabel?: boolean;
}

const providerConfig: Record<
  FulfillmentProvider,
  {
    label: string;
    shortLabel: string;
    icon: typeof Package;
    className: string;
    shippingEstimate: string;
    productionTime: string;
  }
> = {
  printify: {
    label: "Made to Order",
    shortLabel: "Made to Order",
    icon: Package,
    className:
      "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    shippingEstimate: "5–12 business days",
    productionTime: "2–7 business days",
  },
  slant3d: {
    label: "3D Printed by Slant 3D",
    shortLabel: "Slant 3D",
    icon: Printer,
    className:
      "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    shippingEstimate: "4–8 business days",
    productionTime: "1–2 business days",
  },
  self: {
    label: "Made In-House",
    shortLabel: "In-House",
    icon: Truck,
    className:
      "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    shippingEstimate: "3–7 business days",
    productionTime: "1–3 business days",
  },
};

export function FulfillmentBadge({
  provider,
  size = "sm",
  showLabel = true,
}: FulfillmentBadgeProps) {
  const config = providerConfig[provider];
  const Icon = config.icon;

  const sizeClasses =
    size === "sm"
      ? "text-[10px] px-2 py-0.5 gap-1"
      : "text-xs px-2.5 py-1 gap-1.5";
  const iconSize = size === "sm" ? "h-3 w-3" : "h-3.5 w-3.5";

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full border ${config.className} ${sizeClasses}`}
    >
      <Icon className={iconSize} />
      {showLabel && (
        <span>{size === "sm" ? config.shortLabel : config.label}</span>
      )}
    </span>
  );
}

/**
 * Printify shipping profile from the catalog API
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
 * Format production time from days into a human-readable string.
 */
function formatProductionTime(days: number | null | undefined): string {
  if (!days) return "2–7 business days";
  if (days === 1) return "1 business day";
  return `${days} business days`;
}

/**
 * Get the US domestic shipping cost for a given variant from Printify shipping profiles.
 * Returns the first_item cost in USD for the US profile, or null if not found.
 */
function getUsShippingCost(
  shippingData: PrintifyShippingData | null | undefined,
  variantId?: number
): { firstItem: number; additionalItems: number } | null {
  if (!shippingData?.profiles) return null;

  // Find the US profile that covers this variant (or a global profile)
  const usProfile = shippingData.profiles.find((p) => {
    const coversUs = p.countries.includes("US") || p.countries.includes("GLOBAL");
    if (!coversUs) return false;
    if (variantId !== undefined && p.variant_ids.length > 0) {
      return p.variant_ids.includes(variantId);
    }
    return true;
  });

  if (!usProfile) return null;

  return {
    firstItem: usProfile.first_item.cost / 100, // Printify stores costs in cents
    additionalItems: usProfile.additional_items.cost / 100,
  };
}

/**
 * Shipping details panel for product detail pages.
 * Shows production time, shipping estimate, and provider-specific info.
 * Accepts optional real Printify data (productionTimeDays, shippingData, selectedVariantId).
 */
export function ShippingDetails({
  provider,
  productionTimeDays,
  shippingData,
  selectedVariantId,
}: {
  provider: FulfillmentProvider;
  productionTimeDays?: number | null;
  shippingData?: PrintifyShippingData | null;
  selectedVariantId?: number;
}) {
  const config = providerConfig[provider];

  // Use real Printify data when available, fall back to static defaults
  const productionTimeLabel =
    provider === "printify" && productionTimeDays
      ? formatProductionTime(productionTimeDays)
      : config.productionTime;

  const usShipping =
    provider === "printify"
      ? getUsShippingCost(shippingData, selectedVariantId)
      : null;

  const shippingLabel = usShipping
    ? `$${usShipping.firstItem.toFixed(2)} standard (US)`
    : config.shippingEstimate;

  return (
    <div className="space-y-4">
      {/* Provider Badge */}
      <div className="flex items-center gap-2">
        <FulfillmentBadge provider={provider} size="md" />
      </div>

      {/* Shipping Timeline */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-muted/50 rounded-lg p-3">
          <p className="text-xs text-foreground/50 uppercase tracking-wider mb-1">
            Production
          </p>
          <p className="text-sm font-semibold">{productionTimeLabel}</p>
        </div>
        <div className="bg-muted/50 rounded-lg p-3">
          <p className="text-xs text-foreground/50 uppercase tracking-wider mb-1">
            {usShipping ? "Shipping (US)" : "Total Delivery"}
          </p>
          <p className="text-sm font-semibold">{shippingLabel}</p>
        </div>
      </div>

      {/* Provider-specific details */}
      {provider === "printify" && (
        <div className="space-y-3 text-sm text-foreground/70">
          <div className="flex items-start gap-3">
            <Truck className="h-4 w-4 text-accent mt-0.5 shrink-0" />
            <div>
              <p className="font-medium text-foreground">Shipping Options</p>
              {usShipping ? (
                <ul className="mt-1 space-y-1">
                  <li>
                    Standard: ${usShipping.firstItem.toFixed(2)} first item
                    {usShipping.additionalItems > 0
                      ? `, +$${usShipping.additionalItems.toFixed(2)} each additional`
                      : ""}
                  </li>
                  <li>International shipping available — rates calculated at checkout</li>
                </ul>
              ) : (
                <ul className="mt-1 space-y-1">
                  <li>Standard: $4.75+ (2–5 business days after production)</li>
                  <li>Priority: Calculated (2–3 business days after production)</li>
                  <li>Express: +$3.99 (2–3 days total production and delivery)</li>
                </ul>
              )}
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Package className="h-4 w-4 text-accent mt-0.5 shrink-0" />
            <div>
              <p className="font-medium text-foreground">
                Print-on-Demand Fulfillment
              </p>
              <p>
                Each item is custom printed when you order. Production typically
                takes {productionTimeLabel} depending on the print provider and
                product type. Orders ship from the nearest fulfillment center.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Package className="h-4 w-4 text-accent mt-0.5 shrink-0" />
            <div>
              <p className="font-medium text-foreground">
                International Shipping
              </p>
              <p>
                Available to most countries worldwide. International orders may
                take 7–21 business days. Customs duties and taxes may apply.
              </p>
            </div>
          </div>
          <p className="text-xs text-foreground/40 italic">
            Free standard shipping on orders over $48
          </p>
        </div>
      )}

      {provider === "slant3d" && (
        <div className="space-y-3 text-sm text-foreground/70">
          <div className="flex items-start gap-3">
            <Printer className="h-4 w-4 text-accent mt-0.5 shrink-0" />
            <div>
              <p className="font-medium text-foreground">
                3D Printed On-Demand
              </p>
              <p>
                Manufactured at Slant 3D's US-based print farm using industrial
                FDM 3D printers. 99.5% of orders ship within 2 business days.
                Each piece undergoes manual quality control before shipping.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Truck className="h-4 w-4 text-accent mt-0.5 shrink-0" />
            <div>
              <p className="font-medium text-foreground">Shipping</p>
              <p>
                Ships from Boise, Idaho. Domestic delivery in 2–6 business days.
                International shipping available to most countries.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Package className="h-4 w-4 text-accent mt-0.5 shrink-0" />
            <div>
              <p className="font-medium text-foreground">Quality Assurance</p>
              <p>
                Every item goes through a multi-step QC process: file review,
                print optimization, post-processing, and final inspection before
                packing.
              </p>
            </div>
          </div>
        </div>
      )}

      {provider === "self" && (
        <div className="space-y-3 text-sm text-foreground/70">
          <div className="flex items-start gap-3">
            <Package className="h-4 w-4 text-accent mt-0.5 shrink-0" />
            <div>
              <p className="font-medium text-foreground">
                Handcrafted In-House
              </p>
              <p>
                Made with care using our own equipment including laser cutters,
                DTF printers, and 3D printers. Each piece is individually
                crafted and inspected for quality.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Truck className="h-4 w-4 text-accent mt-0.5 shrink-0" />
            <div>
              <p className="font-medium text-foreground">Shipping</p>
              <p>
                Ships directly from our workshop. Standard delivery in 3–7
                business days within the US.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Determine fulfillment provider based on product data.
 * Uses Printify blueprint_id ranges and tags to classify products.
 */
export function detectFulfillmentProvider(product: {
  tags?: string[];
  blueprint_id?: number;
  title?: string;
  description?: string;
}): FulfillmentProvider {
  const tags = product.tags?.map((t) => t.toLowerCase()) || [];
  const title = (product.title || "").toLowerCase();
  const description = (product.description || "").toLowerCase();

  // Check for Slant 3D / 3D printed indicators
  if (
    tags.some(
      (t) =>
        t.includes("3d print") ||
        t.includes("slant") ||
        t.includes("portals") ||
        t.includes("3d-print")
    ) ||
    title.includes("3d print") ||
    description.includes("3d print") ||
    description.includes("slant 3d")
  ) {
    return "slant3d";
  }

  // Check for self-fulfilled indicators
  if (
    tags.some(
      (t) =>
        t.includes("handmade") ||
        t.includes("in-house") ||
        t.includes("custom") ||
        t.includes("laser cut") ||
        t.includes("dtf")
    ) ||
    title.includes("handmade") ||
    title.includes("laser cut")
  ) {
    return "self";
  }

  // Default to Printify for all other products
  return "printify";
}
