import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

export interface ProductVariant {
  id: number;
  attributes: Array<{ name: string; option: string }>;
  stock_status: "instock" | "outofstock" | "onbackorder";
  stock_quantity?: number;
  manage_stock: boolean;
  price: string;
}

interface VariantSelectorDropdownProps {
  variants: ProductVariant[];
  selectedVariantId?: number;
  onVariantChange: (variantId: number) => void;
  className?: string;
}

export default function VariantSelectorDropdown({
  variants,
  selectedVariantId,
  onVariantChange,
  className = "",
}: VariantSelectorDropdownProps) {
  // Generate display label for each variant (e.g., "Black - Large")
  const getVariantLabel = (variant: ProductVariant) => {
    const attributes = variant.attributes
      .map((attr) => attr.option)
      .filter(Boolean)
      .join(" - ");
    return attributes || `Variant ${variant.id}`;
  };

  // Get stock status badge
  const getStockBadge = (variant: ProductVariant) => {
    if (variant.stock_status === "outofstock") {
      return <Badge variant="destructive" className="ml-2 text-xs">Out of Stock</Badge>;
    }
    
    if (variant.manage_stock && variant.stock_quantity !== undefined) {
      if (variant.stock_quantity < 5 && variant.stock_quantity > 0) {
        return <Badge variant="outline" className="ml-2 text-xs border-yellow-500 text-yellow-600">Only {variant.stock_quantity} left</Badge>;
      }
    }
    
    return null;
  };

  // Check if variant is available
  const isVariantAvailable = (variant: ProductVariant) => {
    return variant.stock_status !== "outofstock";
  };

  return (
    <div className={className}>
      <label className="block text-sm font-medium mb-2">
        Select Option
      </label>
      <Select
        value={selectedVariantId?.toString()}
        onValueChange={(value) => onVariantChange(parseInt(value))}
      >
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Choose a variant" />
        </SelectTrigger>
        <SelectContent>
          {variants.map((variant) => {
            const isAvailable = isVariantAvailable(variant);
            const label = getVariantLabel(variant);
            
            return (
              <SelectItem
                key={variant.id}
                value={variant.id.toString()}
                disabled={!isAvailable}
                className="flex items-center justify-between"
              >
                <div className="flex items-center justify-between w-full">
                  <span className={!isAvailable ? "text-muted-foreground line-through" : ""}>
                    {label}
                  </span>
                  {getStockBadge(variant)}
                </div>
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>
      
      {selectedVariantId && (
        <div className="mt-2 text-sm text-muted-foreground">
          {(() => {
            const selected = variants.find(v => v.id === selectedVariantId);
            if (!selected) return null;
            
            if (selected.stock_status === "instock") {
              return <span className="text-green-600">✓ In Stock</span>;
            } else if (selected.stock_status === "onbackorder") {
              return <span className="text-yellow-600">⚠ Available on backorder</span>;
            }
            return null;
          })()}
        </div>
      )}
    </div>
  );
}
