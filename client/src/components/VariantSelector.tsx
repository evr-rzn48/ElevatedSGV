import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";

export interface ProductVariant {
  id: number;
  title: string;
  price: number;
  is_enabled: boolean;
  stock_status?: "instock" | "outofstock" | "onbackorder";
  stock_quantity?: number;
  attributes?: {
    color?: string;
    size?: string;
    [key: string]: string | undefined;
  };
}

interface VariantSelectorProps {
  variants: ProductVariant[];
  onVariantChange?: (variant: ProductVariant) => void;
  defaultVariantId?: number;
}

/**
 * Simplified variant selector with color swatches and size buttons
 * Automatically detects variant attributes (color, size) and renders appropriate UI
 */
export function VariantSelector({ variants, onVariantChange, defaultVariantId }: VariantSelectorProps) {
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(
    () => variants.find(v => v.id === defaultVariantId) || variants.find(v => v.is_enabled) || variants[0] || null
  );

  // Extract unique colors and sizes from variants
  const colors = Array.from(
    new Set(
      variants
        .filter(v => v.attributes?.color)
        .map(v => v.attributes!.color!)
    )
  );

  const sizes = Array.from(
    new Set(
      variants
        .filter(v => v.attributes?.size)
        .map(v => v.attributes!.size!)
    )
  );

  const handleVariantSelect = (variant: ProductVariant) => {
    if (!variant.is_enabled || variant.stock_status === "outofstock") {
      return; // Don't allow selection of disabled or out-of-stock variants
    }
    
    setSelectedVariant(variant);
    onVariantChange?.(variant);
  };

  // If no color or size attributes, show simple variant list
  if (colors.length === 0 && sizes.length === 0) {
    return (
      <div className="space-y-2">
        <label className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
          Select Option
        </label>
        <div className="flex flex-wrap gap-2">
          {variants.filter(v => v.is_enabled).map((variant) => (
            <Button
              key={variant.id}
              variant={selectedVariant?.id === variant.id ? "default" : "outline"}
              size="sm"
              onClick={() => handleVariantSelect(variant)}
              disabled={variant.stock_status === "outofstock"}
              className="min-w-[80px]"
            >
              {variant.title}
            </Button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Color Selector */}
      {colors.length > 0 && (
        <div className="space-y-3">
          <label className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
            Color
            {selectedVariant?.attributes?.color && (
              <span className="ml-2 text-foreground font-semibold">
                {selectedVariant.attributes.color}
              </span>
            )}
          </label>
          <div className="flex flex-wrap gap-3">
            {colors.map((color) => {
              const variant = variants.find(
                v => v.attributes?.color === color && v.is_enabled
              );
              if (!variant) return null;

              const isSelected = selectedVariant?.attributes?.color === color;
              const isOutOfStock = variant.stock_status === "outofstock";

              return (
                <button
                  key={color}
                  onClick={() => handleVariantSelect(variant)}
                  disabled={isOutOfStock}
                  className={`
                    relative w-10 h-10 rounded-full border-2 transition-all
                    ${isSelected ? "border-accent scale-110" : "border-border hover:border-accent/50"}
                    ${isOutOfStock ? "opacity-40 cursor-not-allowed" : "cursor-pointer"}
                  `}
                  style={{
                    backgroundColor: getColorValue(color),
                  }}
                  aria-label={`Select ${color}`}
                  title={isOutOfStock ? `${color} - Out of Stock` : color}
                >
                  {isSelected && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Check className="h-5 w-5 text-white drop-shadow-lg" strokeWidth={3} />
                    </div>
                  )}
                  {isOutOfStock && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-full h-0.5 bg-destructive rotate-45" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Size Selector */}
      {sizes.length > 0 && (
        <div className="space-y-3">
          <label className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
            Size
            {selectedVariant?.attributes?.size && (
              <span className="ml-2 text-foreground font-semibold">
                {selectedVariant.attributes.size}
              </span>
            )}
          </label>
          <div className="flex flex-wrap gap-2">
            {sizes.map((size) => {
              const variant = variants.find(
                v => v.attributes?.size === size && v.is_enabled
              );
              if (!variant) return null;

              const isSelected = selectedVariant?.attributes?.size === size;
              const isOutOfStock = variant.stock_status === "outofstock";
              const isLowStock = variant.stock_quantity && variant.stock_quantity < 5 && variant.stock_quantity > 0;

              return (
                <Button
                  key={size}
                  variant={isSelected ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleVariantSelect(variant)}
                  disabled={isOutOfStock}
                  className={`
                    min-w-[60px] relative
                    ${isSelected ? "border-2 border-accent" : ""}
                    ${isLowStock ? "border-orange-500" : ""}
                  `}
                  title={
                    isOutOfStock
                      ? `${size} - Out of Stock`
                      : isLowStock
                      ? `${size} - Only ${variant.stock_quantity} left`
                      : size
                  }
                >
                  {size}
                  {isLowStock && !isSelected && (
                    <span className="absolute -top-1 -right-1 w-2 h-2 bg-orange-500 rounded-full" />
                  )}
                </Button>
              );
            })}
          </div>
        </div>
      )}

      {/* Stock Status */}
      {selectedVariant && (
        <div className="text-sm">
          {selectedVariant.stock_status === "instock" && selectedVariant.stock_quantity && selectedVariant.stock_quantity < 5 && (
            <p className="text-orange-600 font-medium">
              Only {selectedVariant.stock_quantity} left in stock
            </p>
          )}
          {selectedVariant.stock_status === "outofstock" && (
            <p className="text-destructive font-medium">Out of Stock</p>
          )}
          {selectedVariant.stock_status === "onbackorder" && (
            <p className="text-muted-foreground font-medium">Available on backorder</p>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Convert color name to hex/rgb value for display
 * Supports common color names and hex codes
 */
function getColorValue(colorName: string): string {
  const colorMap: Record<string, string> = {
    // Basic colors
    black: "#000000",
    white: "#FFFFFF",
    red: "#EF4444",
    blue: "#3B82F6",
    green: "#10B981",
    yellow: "#F59E0B",
    orange: "#F97316",
    purple: "#A855F7",
    pink: "#EC4899",
    gray: "#6B7280",
    grey: "#6B7280",
    
    // Extended colors
    navy: "#1E3A8A",
    teal: "#14B8A6",
    cyan: "#06B6D4",
    indigo: "#6366F1",
    violet: "#8B5CF6",
    fuchsia: "#D946EF",
    rose: "#F43F5E",
    lime: "#84CC16",
    emerald: "#10B981",
    sky: "#0EA5E9",
    
    // Neutral tones
    beige: "#F5F5DC",
    cream: "#FFFDD0",
    ivory: "#FFFFF0",
    charcoal: "#36454F",
    slate: "#708090",
    
    // Brand colors (adjust to your brand)
    elevate: "#00CED1", // Cyan
    integrate: "#9370DB", // Medium purple
    radiate: "#FFD700", // Gold
    cultivate: "#32CD32", // Lime green
  };

  // If it's already a hex code, return it
  if (colorName.startsWith("#")) {
    return colorName;
  }

  // Otherwise look up in color map (case-insensitive)
  return colorMap[colorName.toLowerCase()] || "#9CA3AF"; // Default to gray if not found
}
