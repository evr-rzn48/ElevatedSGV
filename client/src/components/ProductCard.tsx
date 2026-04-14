import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Eye } from "lucide-react";
import ProductQuickView from "./ProductQuickView";
import { FulfillmentBadge, detectFulfillmentProvider } from "./FulfillmentBadge";

interface ProductImage {
  id: number;
  src: string;
  name: string;
  alt: string;
}

interface ProductCategory {
  id: number;
  name: string;
  slug: string;
}

// Printify product interface
export interface PrintifyProduct {
  id: string;
  title: string;
  description: string;
  tags: string[];
  images: Array<{
    src: string;
    variant_ids: number[];
    position: string;
    is_default: boolean;
  }>;
  variants: Array<{
    id: number;
    price: number;
    cost: number;
    title: string;
    is_enabled: boolean;
  }>;
  visible: boolean;
}

// WooCommerce product interface (legacy)
export interface Product {
  id: number;
  name: string;
  slug: string;
  permalink: string;
  price: string;
  regular_price: string;
  sale_price: string;
  on_sale: boolean;
  featured: boolean;
  images: ProductImage[];
  categories: ProductCategory[];
  short_description: string;
}

interface ProductCardProps {
  product: Product | PrintifyProduct;
  badge?: string | null;
}

// Type guard to check if product is Printify
function isPrintifyProduct(product: Product | PrintifyProduct): product is PrintifyProduct {
  return 'variants' in product && typeof product.id === 'string';
}

export function ProductCard({ product, badge }: ProductCardProps) {
  const [showQuickView, setShowQuickView] = useState(false);
  
  // Handle both Printify and WooCommerce products
  const isPrintify = isPrintifyProduct(product);
  
  const primaryImage = isPrintify 
    ? product.images.find(img => img.is_default) || product.images[0]
    : product.images[0];
    
  const productName = isPrintify ? product.title : product.name;
  const productLink = isPrintify ? `/product/${product.id}` : product.permalink;
  const isInternalLink = isPrintify;
  
  // Calculate price for Printify products (use first enabled variant)
  const printifyPrice = isPrintify 
    ? product.variants.find(v => v.is_enabled)?.price || 0
    : 0;
    
  const displayPrice = isPrintify 
    ? (printifyPrice / 100).toFixed(2) // Printify prices are in cents
    : (product.on_sale ? product.sale_price : product.price);
    
  const formattedPrice = displayPrice ? `$${typeof displayPrice === 'string' ? parseFloat(displayPrice).toFixed(2) : displayPrice}` : "Price TBD";

  // Determine badge to show
  const displayBadge = badge || (!isPrintify && product.on_sale ? "Sale" : !isPrintify && product.featured ? "Featured" : null);

  const cardContent = (
    <>
      <div className="relative aspect-[3/4] bg-secondary mb-3 md:mb-4 overflow-hidden rounded-lg">
        {displayBadge && (
          <span className="absolute top-2 left-2 md:top-4 md:left-4 bg-accent text-accent-foreground text-xs font-bold px-2 py-1 md:px-3 z-10 uppercase tracking-wider">
            {displayBadge}
          </span>
        )}
        
        {primaryImage ? (
          <img
            src={primaryImage.src}
            alt={isPrintify ? productName : ('alt' in primaryImage ? (primaryImage.alt || productName) : productName)}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="absolute inset-0 bg-muted flex items-center justify-center text-muted-foreground">
            <span className="uppercase tracking-widest text-xs">Product Image</span>
          </div>
        )}
        
        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center gap-2">
          {isPrintify && (
            <Button
              className="bg-white text-black hover:bg-accent hover:text-white rounded-none translate-y-4 group-hover:translate-y-0 transition-transform duration-300 gap-2 h-10 md:h-auto px-4 md:px-3 text-sm md:text-base"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setShowQuickView(true);
              }}
            >
              <Eye className="h-4 w-4" />
              Quick View
            </Button>
          )}
          {!isPrintify && (
            <Button className="bg-white text-black hover:bg-accent hover:text-white rounded-none translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
              View Product
            </Button>
          )}
        </div>
      </div>
      
      <div className="flex items-center justify-between mb-1">
        <h4 className="font-medium text-base md:text-lg leading-tight group-hover:text-accent transition-colors line-clamp-2 flex-1">
          {productName}
        </h4>
      </div>
      
      <div className="flex items-center justify-between">
        <p className="text-muted-foreground font-mono text-base md:text-sm font-semibold">{formattedPrice}</p>
        {!isPrintify && product.on_sale && product.regular_price && (
          <p className="text-muted-foreground/60 font-mono text-sm line-through">
            ${parseFloat(product.regular_price).toFixed(2)}
          </p>
        )}
      </div>
    </>
  );

  return (
    <>
      {isPrintify && (
        <ProductQuickView
          product={product as PrintifyProduct}
          isOpen={showQuickView}
          onClose={() => setShowQuickView(false)}
        />
      )}
      {isInternalLink ? (
        <Link 
          href={productLink} 
          className="group cursor-pointer block transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
          aria-label={`View details for ${productName}`}
        >
          {cardContent}
        </Link>
      ) : (
        <a
          href={productLink}
          target="_blank"
          rel="noopener noreferrer"
          className="group cursor-pointer block transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
          aria-label={`View ${productName} on external site`}
        >
          {cardContent}
        </a>
      )}
    </>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[3/4] bg-muted mb-4 rounded"></div>
      <div className="h-5 bg-muted rounded w-3/4 mb-2"></div>
      <div className="h-4 bg-muted rounded w-1/4"></div>
    </div>
  );
}

