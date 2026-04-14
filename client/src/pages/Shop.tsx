import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { useMemo, useState } from "react";
import { Link } from "wouter";
import { ProductCard, ProductCardSkeleton } from "@/components/ProductCard";
import SiteHeader from "@/components/SiteHeader";
import CartDrawer from "@/components/CartDrawer";
import { useCart } from "@/contexts/CartContext";
import { MediaLibraryInsert } from "@/components/MediaLibraryInsert";
import { motion } from "framer-motion";
import { BookOpen, Headphones, Layers, ArrowRight, ExternalLink } from "lucide-react";

// ─── Category mapping helpers ──────────────────────────────────────────────

const TYPE_LABELS: Record<string, string> = {
  hoodies: "HOODIES",
  tshirts: "T-SHIRTS",
  hats: "HATS",
  mugs: "MUGS",
  stickers: "STICKERS",
  journals: "JOURNALS",
  prints: "PRINTS",
  magnets: "MAGNETS",
};

function inferProductType(title: string): string {
  const t = title.toLowerCase();
  if (t.includes("hoodie") || t.includes("zip")) return "hoodies";
  if (t.includes("tee") || t.includes("shirt")) return "tshirts";
  if (t.includes("cap") || t.includes("trucker") || t.includes("hat")) return "hats";
  if (t.includes("mug")) return "mugs";
  if (t.includes("sticker")) return "stickers";
  if (t.includes("journal") || t.includes("notebook")) return "journals";
  if (t.includes("canvas") || t.includes("print") || t.includes("poster")) return "prints";
  if (t.includes("magnet")) return "magnets";
  return "other";
}

// ─── Digital product card ──────────────────────────────────────────────────

interface DigitalProduct {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  coverImageUrl: string | null;
  price: number;
  type: string;
  isPublished: boolean;
}

function DigitalProductCard({ product }: { product: DigitalProduct }) {
  const priceFormatted = `$${(product.price / 100).toFixed(2)}`;
  const Icon =
    product.type === "audio" ? Headphones
    : product.type === "bundle" || product.type === "course" ? Layers
    : BookOpen;

  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      className="border border-border rounded-xl overflow-hidden group bg-background hover:border-accent/50 transition-colors duration-300 flex flex-col"
    >
      {product.coverImageUrl ? (
        <div className="aspect-[4/3] overflow-hidden bg-muted">
          <img
            src={product.coverImageUrl}
            alt={product.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      ) : (
        <div className="aspect-[4/3] bg-gradient-to-br from-accent/10 to-muted flex items-center justify-center">
          <Icon className="h-10 w-10 text-accent/40" />
        </div>
      )}
      <div className="p-5 flex flex-col flex-1 gap-3">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Icon className="h-4 w-4" />
          <span className="text-xs uppercase tracking-widest font-medium">{product.type}</span>
        </div>
        <h3 className="font-serif font-bold text-lg leading-snug group-hover:text-accent transition-colors">
          {product.title}
        </h3>
        {product.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">{product.description}</p>
        )}
        <div className="flex items-center justify-between mt-auto pt-3 border-t border-border">
          <span className="font-mono font-semibold text-base">{priceFormatted}</span>
          <Button size="sm" className="gap-1.5">
            Get Access <ExternalLink className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Grid Group helper — renders a batch of products ──────────────────────
function GridGroup({ products }: { products: any[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {products.map((product: any) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

// ─── Main Shop Component ───────────────────────────────────────────────────

export default function Shop() {
  useAuth(); // keeps auth context alive
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { totalItems } = useCart();
  const [activeTab, setActiveTab] = useState("all");
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc" | "newest" | "type">("featured");

  const MEDIA_INSERT_INTERVAL = 8;

  // ── Data fetching ───────────────────────────────────────────────────────

  const { data: printifyData, isLoading: productsLoading } = trpc.printify.products.useQuery({ limit: 50 });
  const { data: categoryMappings } = trpc.media.categoryMappings.useQuery();
  const { data: digitalProducts } = trpc.media.digitalProducts.useQuery();

  // ── Product processing ─────────────────────────────────────────────────

  const getProductType = (product: any): string => {
    if (categoryMappings && categoryMappings[product.id]) return categoryMappings[product.id];
    return inferProductType(product.title);
  };

  const productsData = useMemo(() => {
    if (!printifyData) return null;
    return { products: printifyData.products, total: printifyData.total };
  }, [printifyData]);

  const productTypes = useMemo(() => {
    if (!productsData?.products) return [];
    const types = new Set<string>();
    productsData.products.forEach((p: any) => {
      const t = getProductType(p);
      if (t !== "other") types.add(t);
    });
    return Array.from(types).sort();
  }, [productsData, categoryMappings]);

  const categoryTabs = useMemo(() => [
    { id: "all", label: "ALL" },
    ...productTypes.map((type) => ({ id: type, label: TYPE_LABELS[type] ?? type.toUpperCase() })),
  ], [productTypes]);

  const filteredProducts = useMemo(() => {
    if (!productsData?.products) return [];
    let filtered = productsData.products;
    if (activeTab !== "all") {
      filtered = filtered.filter((p: any) => getProductType(p) === activeTab);
    }
    return [...filtered].sort((a: any, b: any) => {
      const priceA = a.variants.find((v: any) => v.is_enabled)?.price ?? 0;
      const priceB = b.variants.find((v: any) => v.is_enabled)?.price ?? 0;
      switch (sortBy) {
        case "price-asc": return priceA - priceB;
        case "price-desc": return priceB - priceA;
        case "newest": return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case "type": return getProductType(a).localeCompare(getProductType(b));
        default: return 0;
      }
    });
  }, [productsData, activeTab, sortBy, categoryMappings]);

  // Build product grid with interspersed media inserts
  const productGridSegments = useMemo(() => {
    const segments: Array<{ type: "grid"; products: any[] } | { type: "media"; key: string }> = [];
    let batch: any[] = [];
    filteredProducts.forEach((product: any, index: number) => {
      batch.push(product);
      if (batch.length === MEDIA_INSERT_INTERVAL) {
        segments.push({ type: "grid", products: [...batch] });
        batch = [];
        if (index < filteredProducts.length - 1) {
          segments.push({ type: "media", key: `media-${index}` });
        }
      }
    });
    if (batch.length > 0) segments.push({ type: "grid", products: batch });
    return segments;
  }, [filteredProducts]);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <SiteHeader onCartOpen={() => setIsCartOpen(true)} />

      {/* ── Shop Hero ─────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 z-0 opacity-15 pointer-events-none select-none">
          <MediaLibraryInsert count={1} type="image" layout="spotlight" refreshInterval={25000} className="h-full" />
        </div>
        <div className="relative z-10 container py-20 text-center">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="text-accent font-bold tracking-widest uppercase text-sm mb-3 block">
              EL Visionworks48 — Shop
            </span>
            <h1 className="font-serif text-5xl md:text-6xl font-bold mb-5 leading-tight">
              Wear the Vision.
              <br />
              <span className="text-accent">Live the Practice.</span>
            </h1>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto leading-relaxed">
              Every piece is rooted in the same framework: the inner narrative shapes external
              reality. What you choose to carry says something about what you're building.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ── Poetry Insert ─────────────────────────────────────────────── */}
      <section className="border-b border-border bg-muted/20">
        <div className="container py-12">
          <MediaLibraryInsert count={1} type="poem" layout="spotlight" refreshInterval={60000} />
        </div>
      </section>

      {/* ── Physical Products ─────────────────────────────────────────── */}
      <section className="py-16 bg-background flex-1">
        <div className="container">
          <div className="text-center mb-10">
            <span className="text-accent font-bold tracking-widest uppercase text-sm mb-2 block">Collection</span>
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-3">Browse by Type</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Mindful apparel and accessories — each designed from the same creative process that
              produces the poetry, art, and practice work.
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-3 justify-center mb-8">
            {categoryTabs.map((tab) => (
              <Button
                key={tab.id}
                variant={activeTab === tab.id ? "default" : "outline"}
                onClick={() => setActiveTab(tab.id)}
                className="font-bold tracking-wider"
              >
                {tab.label}
              </Button>
            ))}
          </div>

          {/* Sort + Count */}
          <div className="flex justify-between items-center mb-8">
            <p className="text-sm text-muted-foreground">
              {filteredProducts.length} {filteredProducts.length === 1 ? "product" : "products"} available
            </p>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Sort by:</span>
              <Select value={sortBy} onValueChange={(v: any) => setSortBy(v)}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="featured">Featured</SelectItem>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="type">Type</SelectItem>
                  <SelectItem value="price-asc">Price: Low to High</SelectItem>
                  <SelectItem value="price-desc">Price: High to Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Products + Media Inserts */}
          {productsLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => <ProductCardSkeleton key={i} />)}
            </div>
          ) : filteredProducts.length > 0 ? (
            <div className="space-y-10">
              {productGridSegments.map((segment, i) =>
                segment.type === "grid" ? (
                  <GridGroup key={`grid-${i}`} products={segment.products} />
                ) : (
                  <div key={segment.key} className="py-6 border-y border-border">
                    <p className="text-xs uppercase tracking-widest text-muted-foreground text-center mb-5">
                      From the Studio
                    </p>
                    <MediaLibraryInsert count={3} type="audio" layout="horizontal" className="justify-center" />
                  </div>
                )
              )}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-muted-foreground mb-4">No products found in this category.</p>
              <Button onClick={() => setActiveTab("all")} variant="outline">
                View All Products
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* ── Knowledge Assets (Digital Products) ──────────────────────── */}
      {digitalProducts && digitalProducts.length > 0 && (
        <section className="py-16 bg-muted/30 border-t border-border">
          <div className="container">
            <div className="text-center mb-10">
              <span className="text-accent font-bold tracking-widest uppercase text-sm mb-2 block">
                Knowledge Assets
              </span>
              <h2 className="font-serif text-3xl md:text-4xl font-bold mb-3">The Framework, Delivered</h2>
              <p className="text-muted-foreground max-w-xl mx-auto">
                The poetry book, guided meditations, and workshop recordings — the inner narrative
                IP in its most concentrated, transferable form.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {(digitalProducts as DigitalProduct[]).map((product) => (
                <DigitalProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Community CTA ────────────────────────────────────────────── */}
      <section className="py-14 border-t border-border bg-background">
        <div className="container">
          <div className="max-w-2xl mx-auto text-center">
            <MediaLibraryInsert count={3} type="image" layout="horizontal" className="justify-center mb-8" />
            <h3 className="font-serif text-2xl font-bold mb-3">Beyond the Shop</h3>
            <p className="text-muted-foreground mb-6">
              The Creative Council, mutual aid network, and community practice programs — part of
              the same ecosystem, rooted in the same values.
            </p>
            <Link href="/community">
              <Button variant="outline" className="gap-2">
                Explore the Community <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </div>
  );
}
