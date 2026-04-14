import { useCart } from "@/contexts/CartContext";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  X,
  Minus,
  Plus,
  ShoppingBag,
  Package,
  Printer,
  Hand,
  Truck,
  Clock,
  AlertTriangle,
} from "lucide-react";
import { useMemo } from "react";
import {
  splitOrderByProvider,
  isMixedProviderCart,
  getShipmentSummary,
  type ShipmentGroup,
} from "@/lib/orderSplitter";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const providerIcons = {
  package: Package,
  printer: Printer,
  hand: Hand,
};

const providerColors: Record<string, string> = {
  blue: "border-blue-500/30 bg-blue-500/5",
  purple: "border-purple-500/30 bg-purple-500/5",
  emerald: "border-emerald-500/30 bg-emerald-500/5",
};

const providerBadgeColors: Record<string, string> = {
  blue: "bg-blue-500/10 text-blue-600",
  purple: "bg-purple-500/10 text-purple-600",
  emerald: "bg-emerald-500/10 text-emerald-600",
};

function ShipmentGroupSection({
  group,
  groupIndex,
  totalGroups,
  removeItem,
  updateQuantity,
}: {
  group: ShipmentGroup;
  groupIndex: number;
  totalGroups: number;
  removeItem: (productId: string, variantId?: number) => void;
  updateQuantity: (
    productId: string,
    variantId: number | undefined,
    quantity: number
  ) => void;
}) {
  const Icon = providerIcons[group.icon];
  const borderColor = providerColors[group.color] || providerColors.blue;
  const badgeColor =
    providerBadgeColors[group.color] || providerBadgeColors.blue;

  return (
    <div className={`rounded-xl border-2 ${borderColor} overflow-hidden`}>
      {/* Shipment Header */}
      <div className="px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`p-1.5 rounded-lg ${badgeColor}`}>
            <Icon className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-semibold">
              Shipment {groupIndex + 1} of {totalGroups}
            </p>
            <p className="text-xs text-muted-foreground">{group.label}</p>
          </div>
        </div>
        <span
          className={`text-xs font-medium px-2 py-1 rounded-full ${badgeColor}`}
        >
          {group.itemCount} {group.itemCount === 1 ? "item" : "items"}
        </span>
      </div>

      <Separator />

      {/* Items */}
      <div className="p-3 space-y-3">
        {group.items.map((item) => (
          <div
            key={`${item.productId}-${item.variantId}`}
            className="flex gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors"
          >
            {/* Product Image */}
            <div className="w-16 h-16 rounded-lg overflow-hidden bg-muted flex-shrink-0">
              <img
                src={item.image || "/placeholder.svg"}
                alt={item.title}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Product Info */}
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-medium truncate">{item.title}</h4>
              {item.variantTitle && (
                <p className="text-xs text-muted-foreground">
                  {item.variantTitle}
                </p>
              )}
              <p className="text-sm font-semibold text-accent mt-0.5">
                ${(item.price / 100).toFixed(2)}
              </p>

              {/* Quantity Controls */}
              <div className="flex items-center gap-1.5 mt-1.5">
                <button
                  onClick={() =>
                    updateQuantity(
                      item.productId,
                      item.variantId,
                      item.quantity - 1
                    )
                  }
                  className="p-0.5 hover:bg-muted rounded transition-colors"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="text-xs font-medium w-6 text-center">
                  {item.quantity}
                </span>
                <button
                  onClick={() =>
                    updateQuantity(
                      item.productId,
                      item.variantId,
                      item.quantity + 1
                    )
                  }
                  className="p-0.5 hover:bg-muted rounded transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Remove Button */}
            <button
              onClick={() => removeItem(item.productId, item.variantId)}
              className="text-muted-foreground hover:text-destructive transition-colors self-start p-1"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Shipment Footer */}
      <div className="px-4 py-3 bg-muted/30 space-y-1.5">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Subtotal</span>
          <span className="font-semibold">
            ${(group.subtotal / 100).toFixed(2)}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Clock className="h-3 w-3" />
          <span>Production: {group.productionTime}</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Truck className="h-3 w-3" />
          <span>Delivery: {group.shippingEstimate}</span>
        </div>
      </div>
    </div>
  );
}

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { items, removeItem, updateQuantity, totalPrice, totalItems, clearCart } =
    useCart();

  // Split items into shipment groups
  const shipmentGroups = useMemo(() => splitOrderByProvider(items), [items]);
  const isMixed = useMemo(() => isMixedProviderCart(items), [items]);
  const mixedSummary = useMemo(
    () => getShipmentSummary(shipmentGroups),
    [shipmentGroups]
  );

  const handleCheckout = () => {
    // Navigate to internal checkout page
    window.location.href = "/checkout";
  };

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 bg-black/50 z-40 transition-opacity ${
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-background border-l border-border z-50 transform transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-5 border-b border-border">
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5" />
              <h2 className="text-lg font-serif font-bold">
                Cart ({totalItems})
              </h2>
            </div>
            <div className="flex items-center gap-2">
              {items.length > 0 && (
                <button
                  onClick={clearCart}
                  className="text-xs text-muted-foreground hover:text-destructive transition-colors"
                >
                  Clear all
                </button>
              )}
              <button
                onClick={onClose}
                className="p-2 hover:bg-muted rounded-lg transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Cart Content */}
          <div className="flex-1 overflow-y-auto p-4">
            {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <ShoppingBag className="h-16 w-16 text-muted-foreground/50 mb-4" />
                <p className="text-lg font-medium mb-2">Your cart is empty</p>
                <p className="text-sm text-muted-foreground mb-6">
                  Add some items to get started
                </p>
                <Button onClick={onClose}>Continue Shopping</Button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Mixed Provider Notice */}
                {isMixed && (
                  <div className="flex items-start gap-2.5 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
                    <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-amber-700">
                        Ships separately
                      </p>
                      <p className="text-xs text-amber-600/80 mt-0.5">
                        {mixedSummary}
                      </p>
                    </div>
                  </div>
                )}

                {/* Shipment Groups */}
                {shipmentGroups.map((group, index) => (
                  <ShipmentGroupSection
                    key={group.provider}
                    group={group}
                    groupIndex={index}
                    totalGroups={shipmentGroups.length}
                    removeItem={removeItem}
                    updateQuantity={updateQuantity}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          {items.length > 0 && (
            <div className="border-t border-border p-5 space-y-3">
              {/* Order Summary */}
              {isMixed && (
                <div className="space-y-1.5 pb-2">
                  {shipmentGroups.map((group) => (
                    <div
                      key={group.provider}
                      className="flex items-center justify-between text-xs text-muted-foreground"
                    >
                      <span>{group.label}</span>
                      <span>${(group.subtotal / 100).toFixed(2)}</span>
                    </div>
                  ))}
                  <Separator className="my-1" />
                </div>
              )}

              <div className="flex items-center justify-between text-lg">
                <span className="font-medium">Total</span>
                <span className="font-bold">${totalPrice.toFixed(2)}</span>
              </div>

              <p className="text-xs text-muted-foreground text-center">
                Shipping and taxes calculated at checkout
              </p>

              <Button
                onClick={handleCheckout}
                className="w-full h-12 text-base"
                disabled={items.length === 0}
              >
                Proceed to Checkout
              </Button>

              <a href="/shop" className="block">
                <Button onClick={onClose} variant="outline" className="w-full">
                  Continue Shopping
                </Button>
              </a>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
