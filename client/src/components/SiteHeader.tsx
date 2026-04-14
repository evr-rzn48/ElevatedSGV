import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/contexts/CartContext";

const NAV_LINKS = [
  { href: "/shop", label: "SHOP", side: "left" },
  { href: "/gallery", label: "GALLERY", side: "left" },
  { href: "/", label: "COMMUNITY RESOURCES", side: "right" },
  { href: "/contact", label: "CONTACT", side: "right" },
] as const;

interface SiteHeaderProps {
  onCartOpen?: () => void;
  showCart?: boolean;
  /** Override the announcement bar text. Pass false to hide it. */
  announcement?: string | false;
}

export default function SiteHeader({
  onCartOpen,
  showCart = true,
  announcement = "Building Tomorrow in the Now",
}: SiteHeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { totalItems } = useCart();
  const [location] = useLocation();

  const isActive = (href: string) => {
    if (href === "/") return location === "/";
    return location.startsWith(href);
  };

  return (
    <>
      {/* Announcement Bar */}
      {announcement !== false && (
        <div className="bg-primary text-primary-foreground py-2 text-center text-xs font-medium tracking-widest uppercase">
          {announcement}
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
        <div className="container flex h-20 items-center justify-between">
          {/* Mobile hamburger */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-6 w-6" />
            </Button>
          </div>

          {/* Left nav */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium tracking-wide">
            {NAV_LINKS.filter((l) => l.side === "left").map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={`transition-colors ${
                  isActive(href) ? "text-accent font-semibold" : "hover:text-accent"
                }`}
              >
                {label}
              </Link>
            ))}
          </nav>

          {/* Centered logo */}
          <Link
            href="/"
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          >
            <h1 className="font-serif text-2xl md:text-3xl font-bold tracking-tighter select-none">
              VISIONST48
            </h1>
          </Link>

          {/* Right nav + cart */}
          <div className="flex items-center gap-4">
            <nav className="hidden md:flex items-center gap-8 text-sm font-medium tracking-wide mr-4">
              {NAV_LINKS.filter((l) => l.side === "right").map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className={`transition-colors ${
                    isActive(href) ? "text-accent font-semibold" : "hover:text-accent"
                  }`}
                >
                  {label}
                </Link>
              ))}
            </nav>

            {showCart && (
              <Button
                variant="ghost"
                size="icon"
                className="relative hover:text-accent"
                onClick={onCartOpen}
                aria-label="Open cart"
              >
                <ShoppingBag className="h-5 w-5" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-accent text-accent-foreground text-xs flex items-center justify-center font-bold">
                    {totalItems}
                  </span>
                )}
              </Button>
            )}
          </div>
        </div>

        {/* Mobile fullscreen menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden fixed inset-0 z-50 bg-background/95 backdrop-blur-md flex flex-col">
            <div className="flex items-center justify-between px-6 py-5 border-b border-border/40">
              <Link href="/" onClick={() => setIsMobileMenuOpen(false)}>
                <h1 className="font-serif text-2xl font-bold tracking-tighter">VISIONST48</h1>
              </Link>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label="Close menu"
              >
                <X className="h-6 w-6" />
              </Button>
            </div>
            <nav className="flex flex-col gap-1 p-6">
              {NAV_LINKS.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className={`text-2xl font-bold tracking-wide py-3 border-b border-border/20 transition-colors ${
                    isActive(href) ? "text-accent" : "hover:text-accent"
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {label}
                </Link>
              ))}
              {showCart && (
                <button
                  className="text-2xl font-bold tracking-wide py-3 border-b border-border/20 hover:text-accent transition-colors text-left"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onCartOpen?.();
                  }}
                >
                  CART {totalItems > 0 && `(${totalItems})`}
                </button>
              )}
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
