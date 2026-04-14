import { ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Cart Widget Component
 * Opens the cart drawer. State is managed by CartContext (local, Stripe-backed checkout).
 */
interface CartWidgetProps {
  onClick?: () => void;
  itemCount?: number;
}

export function CartWidget({ onClick, itemCount }: CartWidgetProps) {
  return (
    <Button
      variant="ghost"
      size="icon"
      className="relative hover:text-accent"
      onClick={onClick}
      aria-label="View shopping cart"
    >
      <ShoppingBag className="h-5 w-5" />
      {itemCount !== undefined && itemCount > 0 && (
        <span className="absolute -top-1 -right-1 bg-accent text-white text-xs rounded-full h-4 w-4 flex items-center justify-center font-bold">
          {itemCount > 9 ? "9+" : itemCount}
        </span>
      )}
    </Button>
  );
}
