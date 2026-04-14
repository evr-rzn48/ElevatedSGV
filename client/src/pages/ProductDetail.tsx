import SiteHeader from "@/components/SiteHeader";
import { useState, useEffect, useMemo } from "react";
import { useParams, Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useCart } from "@/contexts/CartContext";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  ArrowLeft,
  Check,
  ShoppingBag,
  Shield,
  Truck,
  Star,
  RefreshCw,
  ChevronRight,
  Menu,
  Search,
  Instagram,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  FulfillmentBadge,
  ShippingDetails,
  detectFulfillmentProvider,
  type FulfillmentProvider,
  type PrintifyShippingData,
} from "@/components/FulfillmentBadge";
import { Separator } from "@/components/ui/separator";
import { ProductCard, type PrintifyProduct } from "@/components/ProductCard";
import CartDrawer from "@/components/CartDrawer";
import { toast } from "sonner";

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { addItem, totalItems } = useCart();

  const [selectedVariant, setSelectedVariant] = useState<any>(null);
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Fetch the specific product by ID (cache-first with live API fallback)
  const { data: product, isLoading, error: productError } = trpc.printify.getProductById.useQuery(
    { id: id || "" },
    { enabled: !!id, retry: 1 }
  );

  // Fetch related products from the shop (same tags)
  const { data: shopData } = trpc.printify.products.useQuery(
    { limit: 12 },
    { enabled: !!product }
  );

  // Detect fulfillment provider
  const fulfillmentProvider: FulfillmentProvider = product
    ? detectFulfillmentProvider(product)
    : "printify";

  // Get related products (same tags, excluding current)
  const relatedProducts = useMemo(() => {
    if (!shopData?.products || !product) return [];
    const productTags = new Set(product.tags?.map((t: string) => t.toLowerCase()) || []);
    return shopData.products
      .filter((p: any) => p.id !== id)
      .filter((p: any) => p.tags?.some((t: string) => productTags.has(t.toLowerCase())))
      .slice(0, 4);
  }, [shopData, product, id]);

  // Set default variant when product loads
  useEffect(() => {
    if (product?.variants && product.variants.length > 0 && !selectedVariant) {
      const firstEnabled = product.variants.find((v: any) => v.is_enabled);
      setSelectedVariant(firstEnabled || product.variants[0]);
    }
  }, [product, selectedVariant]);

  // Reset state when product changes
  useEffect(() => {
    setSelectedImageIndex(0);
    setSelectedVariant(null);
    setQuantity(1);
    setAddedToCart(false);
  }, [id]);

  const handleAddToCart = () => {
    if (!product || !selectedVariant) return;

    addItem({
      productId: product.id,
      variantId: selectedVariant.id,
      title: product.title,
      variantTitle: selectedVariant.title,
      price: selectedVariant.price,
      image: product.images[0]?.src || "",
      quantity,
    });

    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader onCartOpen={() => setIsCartOpen(true)} />
        <div className="container py-12">
          <div className="grid md:grid-cols-2 gap-8 md:gap-12">
            <div className="aspect-square bg-muted rounded-lg animate-pulse"></div>
            <div className="space-y-4">
              <div className="h-8 bg-muted rounded w-3/4 animate-pulse"></div>
              <div className="h-6 bg-muted rounded w-1/4 animate-pulse"></div>
              <div className="h-20 bg-muted rounded animate-pulse"></div>
              <div className="h-12 bg-muted rounded animate-pulse"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product || productError) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader onCartOpen={() => setIsCartOpen(true)} />
        <div className="container py-24 text-center max-w-2xl mx-auto">
          <div className="bg-muted/30 border border-border rounded-lg p-8 md:p-12">
            <h2 className="text-3xl font-serif mb-4 text-foreground">Product Not Found</h2>
            <p className="text-muted-foreground mb-6">
              This product could not be found. It may have been removed or is temporarily unavailable.
              Browse our full collection below or visit us on Etsy.
            </p>
            
            <div className="space-y-4">
              <a 
                href="https://visionst48.etsy.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-block"
              >
                <Button size="lg" className="gap-2">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M16.5 3c-1.5 0-3 .8-4.5 2.5C10.5 3.8 9 3 7.5 3 4.5 3 2 5.5 2 8.5c0 4 3.5 7.5 8 11.5l2 1.8 2-1.8c4.5-4 8-7.5 8-11.5C22 5.5 19.5 3 16.5 3z"/>
                  </svg>
                  Shop on Etsy
                </Button>
              </a>
              
              <div className="text-sm text-muted-foreground">
                or
              </div>
              
              <Link href="/shop">
                <Button size="lg" variant="outline">
                  Return to Shop
                </Button>
              </Link>
            </div>
            
            <p className="text-xs text-muted-foreground mt-8">
              Visit <a href="https://visionst48.etsy.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-foreground">visionst48.etsy.com</a> for our full product catalog
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Full Site Header */}
      <SiteHeader onCartOpen={() => setIsCartOpen(true)} />

      {/* Breadcrumbs */}
      <div className="border-b border-border/40">
        <div className="container py-3">
          <nav className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <Link href="/shop" className="hover:text-foreground transition-colors">Shop</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground font-medium truncate max-w-[200px] md:max-w-none">{product.title}</span>
          </nav>
        </div>
      </div>

      {/* Product Content */}
      <main className="container py-8 md:py-12">
        <div className="grid md:grid-cols-2 gap-8 md:gap-12">
          {/* Product Images */}
          <div className="space-y-3">
            <div className="aspect-square bg-muted rounded-lg overflow-hidden relative">
              <img
                src={product.images[selectedImageIndex]?.src || "/placeholder.svg"}
                alt={product.title}
                className="w-full h-full object-cover"
              />
              {/* Fulfillment badge on image */}
              <div className="absolute top-3 left-3">
                <FulfillmentBadge provider={fulfillmentProvider} size="md" />
              </div>
            </div>
            {product.images.length > 1 && (
              <div className="grid grid-cols-5 gap-2">
                {product.images.slice(0, 5).map((image: any, idx: number) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`aspect-square bg-muted rounded-md overflow-hidden cursor-pointer transition-all ${
                      selectedImageIndex === idx
                        ? "ring-2 ring-accent ring-offset-2 ring-offset-background"
                        : "hover:opacity-80"
                    }`}
                  >
                    <img
                      src={image.src}
                      alt={`${product.title} ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-5">
            <div>
              <h1 className="text-3xl md:text-4xl font-serif font-bold mb-2">
                {product.title}
              </h1>
              <div className="flex items-center gap-3 mb-3">
                <p className="text-2xl text-accent font-semibold">
                  $
                  {selectedVariant
                    ? (selectedVariant.price / 100).toFixed(2)
                    : "0.00"}
                </p>
                <FulfillmentBadge provider={fulfillmentProvider} size="sm" />
              </div>
              {product.description && (
                <p className="text-sm text-foreground/70 leading-relaxed line-clamp-3">
                  {product.description}
                </p>
              )}
            </div>

            {/* Variant Selection - Single Dropdown */}
            {product.variants && product.variants.length > 1 && (
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Select Option
                </label>
                <Select
                  value={selectedVariant?.id?.toString()}
                  onValueChange={(value) => {
                    const variant = product.variants.find(
                      (v: any) => v.id.toString() === value
                    );
                    if (variant) setSelectedVariant(variant);
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Choose a variant" />
                  </SelectTrigger>
                  <SelectContent>
                    {product.variants
                      .filter((v: any) => v.is_enabled)
                      .map((variant: any) => (
                        <SelectItem
                          key={variant.id}
                          value={variant.id.toString()}
                        >
                          {variant.title} — $
                          {(variant.price / 100).toFixed(2)}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Quantity */}
            <div>
              <label className="text-sm font-medium mb-2 block">Quantity</label>
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-9 w-9"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  −
                </Button>
                <span className="text-lg font-medium w-10 text-center">
                  {quantity}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-9 w-9"
                  onClick={() => setQuantity(quantity + 1)}
                >
                  +
                </Button>
              </div>
            </div>

            {/* Add to Cart */}
            <div className="space-y-2">
              <Button
                onClick={handleAddToCart}
                disabled={!selectedVariant || addedToCart}
                className="w-full h-12 text-base gap-2"
              >
                {addedToCart ? (
                  <>
                    <Check className="h-5 w-5" />
                    Added to Cart
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-5 w-5" />
                    Add to Cart
                  </>
                )}
              </Button>
              <p className="text-xs text-center text-foreground/50">
                Free standard shipping on orders over $48
              </p>
            </div>

            {/* Trust Badges */}
            <div className="border-t border-border pt-4 grid grid-cols-3 gap-3 text-center">
              <div className="flex flex-col items-center gap-1.5">
                <Shield className="h-5 w-5 text-accent" />
                <span className="text-xs text-foreground/60">
                  Secure Checkout
                </span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <Truck className="h-5 w-5 text-accent" />
                <span className="text-xs text-foreground/60">
                  Free Shipping $48+
                </span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <RefreshCw className="h-5 w-5 text-accent" />
                <span className="text-xs text-foreground/60">
                  30-Day Returns
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Collapsible Product Information */}
        <div className="mt-10 max-w-4xl">
          <Accordion
            type="multiple"
            defaultValue={["description", "shipping"]}
            className="w-full"
          >
            <AccordionItem value="description">
              <AccordionTrigger className="text-lg font-semibold">
                Product Description
              </AccordionTrigger>
              <AccordionContent>
                <div className="prose prose-sm max-w-none">
                  <p className="text-foreground/80">
                    {product.description ||
                      "This mindfully crafted product embodies the VisionSt48 philosophy of elevating everyday moments. Each piece is designed to inspire presence and intentional living."}
                  </p>
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="features">
              <AccordionTrigger className="text-lg font-semibold">
                Features & Benefits
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-accent mt-0.5" />
                    <div>
                      <p className="font-medium">Premium Quality</p>
                      <p className="text-sm text-foreground/60">
                        Crafted with attention to detail and superior materials
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-accent mt-0.5" />
                    <div>
                      <p className="font-medium">Sustainable Production</p>
                      <p className="text-sm text-foreground/60">
                        Environmentally conscious manufacturing process
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-accent mt-0.5" />
                    <div>
                      <p className="font-medium">Mindful Design</p>
                      <p className="text-sm text-foreground/60">
                        Created to support your journey of intentional living
                      </p>
                    </div>
                  </div>
                  {fulfillmentProvider === "slant3d" && (
                    <div className="flex items-start gap-3">
                      <Check className="h-5 w-5 text-accent mt-0.5" />
                      <div>
                        <p className="font-medium">3D Printed in the USA</p>
                        <p className="text-sm text-foreground/60">
                          Manufactured at Slant 3D's industrial print farm with
                          rigorous quality control
                        </p>
                      </div>
                    </div>
                  )}
                  <div className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-accent mt-0.5" />
                    <div>
                      <p className="font-medium">Made to Order</p>
                      <p className="text-sm text-foreground/60">
                        Custom printed when you order — reducing waste and
                        ensuring freshness
                      </p>
                    </div>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="shipping">
              <AccordionTrigger className="text-lg font-semibold">
                Shipping & Fulfillment
              </AccordionTrigger>
              <AccordionContent>
                <ShippingDetails
                  provider={fulfillmentProvider}
                  productionTimeDays={(product as any)?.production_time_days}
                  shippingData={(product as any)?.shipping_data as PrintifyShippingData | null}
                  selectedVariantId={selectedVariant?.id}
                />
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="returns">
              <AccordionTrigger className="text-lg font-semibold">
                Returns & Exchanges
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-3 text-sm text-foreground/70">
                  <p>
                    We want you to love your purchase. If you're not completely
                    satisfied, we offer a 30-day return policy for unused items
                    in their original condition.
                  </p>
                  <div className="bg-muted/50 rounded-lg p-4">
                    <p className="font-medium text-foreground mb-1">
                      Made-to-Order Returns
                    </p>
                      <p>
                        Since each item is custom printed to order, we can only
                        accept returns for defective or damaged items. If your
                        item arrives damaged or with a print defect, contact us
                        within 30 days for a free replacement or full refund.
                    </p>
                  </div>
                  {fulfillmentProvider === "slant3d" && (
                    <div className="bg-muted/50 rounded-lg p-4">
                      <p className="font-medium text-foreground mb-1">
                        3D Printed Product Returns
                      </p>
                      <p>
                        Each 3D printed item undergoes quality inspection before
                        shipping. If your item has manufacturing defects,
                        contact us within 30 days for a replacement. Slant 3D
                        maintains a 0.3% defect rate across all orders.
                      </p>
                    </div>
                  )}
                  <p className="text-xs text-foreground/40">
                    To initiate a return, email us at support@visionst48.com
                    with your order number and photos of the issue.
                  </p>
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="reviews">
              <AccordionTrigger className="text-lg font-semibold">
                Customer Reviews
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className="h-5 w-5 fill-accent text-accent"
                        />
                      ))}
                    </div>
                    <span className="text-sm text-foreground/60">
                      5.0 out of 5 stars
                    </span>
                  </div>
                  <div className="text-center py-8 text-foreground/60">
                    <p>
                      No reviews yet. Be the first to review this product!
                    </p>
                    <Button variant="outline" className="mt-4" onClick={() => toast.info("Review system coming soon")}>
                      Write a Review
                    </Button>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-16 border-t border-border pt-12">
            <div className="flex justify-between items-end mb-8">
              <h2 className="font-serif text-3xl md:text-4xl font-bold">You May Also Like</h2>
              <Link href="/shop" className="text-sm font-medium hover:text-accent transition-colors hidden md:block">
                View All Products →
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-8">
              {relatedProducts.map((p: PrintifyProduct) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-foreground text-background pt-12 pb-8 mt-16">
        <div className="container">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <Link href="/">
              <h2 className="font-serif text-xl font-bold tracking-tighter">VISIONST48</h2>
            </Link>
            <nav className="flex items-center gap-6 text-sm text-white/70">
              <Link href="/shop" className="hover:text-white transition-colors">Shop</Link>
              <Link href="/resources" className="hover:text-white transition-colors">Resources</Link>
              <Link href="/contact" className="hover:text-white transition-colors">Contact</Link>
            </nav>
            <p className="text-xs text-white/40">© 2026 VisionSt48</p>
          </div>
        </div>
      </footer>

      {/* Cart Drawer */}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          <div 
            className="fixed inset-y-0 left-0 w-3/4 max-w-sm bg-background border-r border-border shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col h-full">
              <div className="flex items-center justify-between p-6 border-b border-border">
                <h2 className="font-serif text-xl font-bold">MENU</h2>
                <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(false)}>
                  <span className="text-2xl">×</span>
                </Button>
              </div>
              <nav className="flex-1 overflow-y-auto p-6">
                <div className="flex flex-col gap-4">
                  <Link href="/shop" className="text-lg font-medium hover:text-accent transition-colors py-2" onClick={() => setIsMobileMenuOpen(false)}>SHOP</Link>
                  <Link href="/gallery" className="text-lg font-medium hover:text-accent transition-colors py-2" onClick={() => setIsMobileMenuOpen(false)}>GALLERY</Link>
                  <Separator className="my-2" />
                  <Link href="/resources" className="text-lg font-medium hover:text-accent transition-colors py-2" onClick={() => setIsMobileMenuOpen(false)}>RESOURCES</Link>
                  <Link href="/contact" className="text-lg font-medium hover:text-accent transition-colors py-2" onClick={() => setIsMobileMenuOpen(false)}>CONTACT</Link>
                  <Link href="/blog" className="text-lg font-medium hover:text-accent transition-colors py-2" onClick={() => setIsMobileMenuOpen(false)}>BLOG</Link>
                </div>
              </nav>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

