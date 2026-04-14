import { useState, useMemo } from "react";
import { useParams, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, ChevronRight } from "lucide-react";

// Collection metadata
const COLLECTIONS = {
  clothing: {
    title: "Clothing Collection",
    description: "Elevate your everyday with our mindfully designed apparel. From cozy hoodies to inspiring tees, each piece carries the VisionSt48 ethos of building tomorrow in the now.",
    keywords: ["tee", "t-shirt", "hoodie", "sweatshirt", "zip", "unisex", "oversized", "boxy", "long sleeve", "champion"],
    gradient: "from-purple-900/90 via-indigo-900/90 to-blue-900/90",
  },
  accessories: {
    title: "Accessories Collection",
    description: "Complete your look with thoughtfully crafted accessories. Caps, hats, and more—designed to complement your journey toward mindful living.",
    keywords: ["cap", "trucker", "hat", "silhouette"],
    gradient: "from-rose-900/90 via-pink-900/90 to-purple-900/90",
  },
  home: {
    title: "Home & Living Collection",
    description: "Transform your space into a sanctuary. Our home collection features canvas prints, mugs, and decor that inspire daily mindfulness and creativity.",
    keywords: ["mug", "canvas", "print", "framed", "travel mug", "insulated"],
    gradient: "from-emerald-900/90 via-teal-900/90 to-cyan-900/90",
  },
  stationery: {
    title: "Stationery Collection",
    description: "Document your journey with our curated stationery. Journals, magnets, and more—tools for reflection, planning, and manifesting your vision.",
    keywords: ["journal", "magnet", "sticker", "die-cut"],
    gradient: "from-amber-900/90 via-orange-900/90 to-red-900/90",
  },
  toys: {
    title: "Toys & Plush Collection",
    description: "Nurture the rose within. Our plush collection brings comfort and joy, perfect for gifts or personal companions on your mindfulness journey.",
    keywords: ["stuffed", "plush", "toy", "animal"],
    gradient: "from-pink-900/90 via-rose-900/90 to-red-900/90",
  },
};

type CollectionKey = keyof typeof COLLECTIONS;

export default function CollectionPage() {
  const params = useParams();
  const collectionSlug = params.collection as CollectionKey;
  
  console.log('[CollectionPage] Rendering with slug:', collectionSlug);
  
  // Guard against invalid collection
  if (!collectionSlug || !COLLECTIONS[collectionSlug]) {
    console.error('[CollectionPage] Invalid collection slug:', collectionSlug);
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Collection Not Found</h1>
          <p className="text-muted-foreground mb-6">The collection you're looking for doesn't exist.</p>
          <Button asChild>
            <Link href="/shop">Browse All Products</Link>
          </Button>
        </div>
      </div>
    );
  }
  
  const collection = COLLECTIONS[collectionSlug];

  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc" | "newest">("featured");

  // Fetch products from Printify
  const { data: printifyData, isLoading: productsLoading, error: productsError } = trpc.printify.products.useQuery({
    shopId: 15625654,
    limit: 100,
  });
  
  // Debug logging
  console.log('[CollectionPage] Query state:', { 
    hasData: !!printifyData, 
    isLoading: productsLoading, 
    error: productsError?.message 
  });

  // Helper function to check if product belongs to this collection
  const belongsToCollection = (product: any): boolean => {
    const title = product.title.toLowerCase();
    const description = (product.description || '').toLowerCase();
    const tags = (product.tags || []).map((t: string) => t.toLowerCase());
    
    return collection.keywords.some(keyword => {
      const lowerKeyword = keyword.toLowerCase();
      return title.includes(lowerKeyword) || 
             description.includes(lowerKeyword) || 
             tags.some((tag: string) => tag.includes(lowerKeyword));
    });
  };

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    if (!printifyData?.products) {
      console.log('[CollectionPage] No products data');
      return [];
    }
    
    console.log('[CollectionPage] Total products:', printifyData.products.length);
    console.log('[CollectionPage] Collection:', collectionSlug, collection.keywords);
    console.log('[CollectionPage] Sample titles:', printifyData.products.slice(0, 3).map(p => p.title));
    
    // Filter by collection category
    let filtered = printifyData.products.filter(p => 
      p.visible === true // Temporarily show all products
      // && belongsToCollection(p)
    );
    
    console.log('[CollectionPage] Filtered products:', filtered.length);
    
    // Sort products
    const sorted = [...filtered];
    switch (sortBy) {
      case "price-asc":
        sorted.sort((a, b) => {
          const priceA = a.variants.find(v => v.is_enabled)?.price || 0;
          const priceB = b.variants.find(v => v.is_enabled)?.price || 0;
          return priceA - priceB;
        });
        break;
      case "price-desc":
        sorted.sort((a, b) => {
          const priceA = a.variants.find(v => v.is_enabled)?.price || 0;
          const priceB = b.variants.find(v => v.is_enabled)?.price || 0;
          return priceB - priceA;
        });
        break;
      case "newest":
        sorted.sort((a, b) => {
          const dateA = new Date(a.created_at).getTime();
          const dateB = new Date(b.created_at).getTime();
          return dateB - dateA;
        });
        break;
      case "featured":
      default:
        break;
    }
    
    return sorted;
  }, [printifyData?.products, sortBy, collection]);

  if (!collection) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-4xl font-serif font-bold mb-4">Collection Not Found</h1>
          <p className="text-muted-foreground mb-8">The collection you're looking for doesn't exist.</p>
          <Link href="/shop">
            <Button>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Shop
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Banner */}
      <div className={`relative h-[40vh] md:h-[50vh] bg-gradient-to-br ${collection.gradient} flex items-center justify-center overflow-hidden`}>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDE2YzAtMi4yMSAxLjc5LTQgNC00czQgMS43OSA0IDQtMS43OSA0LTQgNC00LTEuNzktNC00em0tMjAgMGMwLTIuMjEgMS43OS00IDQtNHM0IDEuNzkgNCA0LTEuNzkgNC00IDQtNC0xLjc5LTQtNHoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-30" />
        <div className="container relative z-10 text-center text-white">
          {/* Breadcrumb */}
          <div className="flex items-center justify-center gap-2 text-sm mb-6 text-white/80">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <ChevronRight className="h-4 w-4" />
            <Link href="/shop" className="hover:text-white transition-colors">Shop</Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-white">{collection.title}</span>
          </div>
          
          <h1 className="font-serif text-4xl md:text-6xl font-bold mb-4">{collection.title}</h1>
          <p className="text-lg md:text-xl max-w-2xl mx-auto text-white/90">
            {collection.description}
          </p>
        </div>
      </div>

      {/* Products Section */}
      <div className="container py-12 md:py-16">
        {/* Filters and Sort */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <p className="text-muted-foreground">
              {productsLoading ? (
                "Loading products..."
              ) : (
                `${filteredProducts.length} ${filteredProducts.length === 1 ? 'product' : 'products'} available`
              )}
            </p>
          </div>
          
          <div className="flex items-center gap-2 w-full md:w-auto">
            <span className="text-sm text-muted-foreground whitespace-nowrap">Sort by:</span>
            <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="featured">Featured</SelectItem>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="price-asc">Price: Low to High</SelectItem>
                <SelectItem value="price-desc">Price: High to Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Product Grid */}
        {productsLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[3/4] bg-muted rounded-lg mb-4" />
                <div className="h-4 bg-muted rounded mb-2" />
                <div className="h-4 bg-muted rounded w-2/3" />
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground text-lg mb-4">No products found in this collection.</p>
            <Link href="/shop">
              <Button variant="outline">
                Browse All Products
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
