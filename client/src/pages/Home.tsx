import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { ArrowRight, Instagram, Menu, Search, ShoppingBag, X } from "lucide-react";
import { toast } from "sonner";
import { useMemo, useState } from "react";
import { Link } from "wouter";
import { ProductCard, ProductCardSkeleton, type Product } from "@/components/ProductCard";
import CartDrawer from "@/components/CartDrawer";
import { useCart } from "@/contexts/CartContext";
import { FilterPanel } from "@/components/FilterPanel";
import { HeroCarousel } from "@/components/HeroCarousel";

export default function Home() {
  // The userAuth hooks provides authentication state
  // To implement login/logout functionality, simply call logout() or redirect to getLoginUrl()
  let { user, loading, error, isAuthenticated, logout } = useAuth();

  const [activeTab, setActiveTab] = useState("all");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc" | "newest" | "type">("featured");
  const { totalItems } = useCart();

  // Fetch products from Printify
  const { data: printifyData, isLoading: productsLoading } = trpc.printify.products.useQuery({
    limit: 50, // Fetch more products to ensure we have enough for filtering
  });

  // Extract products from Printify response
  const productsData = useMemo(() => {
    if (!printifyData) return null;
    return { products: printifyData.products, total: printifyData.total };
  }, [printifyData]);

  // No categories from WooCommerce anymore - using Printify tags
  const categories = null;

  // Map Printify tags to our tab system
  const categoryTabs = useMemo(() => {
    const brandLines = ["elevate", "integrate", "radiate", "cultivate", "meditate", "motivate", "resonate"];
    
    if (productsData?.products) {
      // Extract unique tags from all products that match brand lines
      const allTags = new Set<string>();
      productsData.products.forEach(product => {
        product.tags?.forEach(tag => {
          const tagLower = tag.toLowerCase();
          if (brandLines.some(line => tagLower.includes(line))) {
            allTags.add(tagLower);
          }
        });
      });
      return ["all", ...Array.from(allTags)];
    }
    
    return ["all", ...brandLines];
  }, [productsData?.products]);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    if (!productsData?.products) return [];
    
    // First filter: only show published/visible products
    let visibleProducts = productsData.products.filter(p => p.visible === true);
    
    // Second filter: by category/tag
    if (activeTab !== "all") {
      visibleProducts = visibleProducts.filter(p => 
        p.tags?.some(tag => tag.toLowerCase().includes(activeTab.toLowerCase()))
      );
    }
    
    // Helper function to categorize product by type
    const getProductType = (product: any): string => {
      const title = product.title.toLowerCase();
      if (title.includes('tee') || title.includes('t-shirt') || title.includes('hoodie') || title.includes('sweatshirt') || title.includes('zip')) {
        return 'clothing';
      } else if (title.includes('cap') || title.includes('trucker') || title.includes('hat')) {
        return 'accessories';
      } else if (title.includes('mug') || title.includes('canvas') || title.includes('print') || title.includes('framed')) {
        return 'home';
      } else if (title.includes('journal') || title.includes('magnet') || title.includes('sticker')) {
        return 'stationery';
      } else if (title.includes('stuffed') || title.includes('plush')) {
        return 'toys';
      }
      return 'other';
    };
    
    // Third step: sort products
    const sorted = [...visibleProducts];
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
          return dateB - dateA; // Newest first
        });
        break;
      case "type":
        // Sort by product type (Clothing, Accessories, Home, Stationery, Other)
        const typeOrder = ['clothing', 'accessories', 'home', 'stationery', 'toys', 'other'];
        sorted.sort((a, b) => {
          const typeA = getProductType(a);
          const typeB = getProductType(b);
          return typeOrder.indexOf(typeA) - typeOrder.indexOf(typeB);
        });
        break;
      case "featured":
      default:
        // Keep original order (featured/default)
        break;
    }
    
    return sorted;
  }, [productsData?.products, activeTab, sortBy]);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground selection:bg-accent selection:text-accent-foreground">
      {/* Announcement Bar */}
      <div className="bg-primary text-primary-foreground py-2 text-center text-xs font-medium tracking-widest uppercase">
        Building Tomorrow in the Now
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
        <div className="container flex h-20 items-center justify-between">
          {/* Mobile Menu */}
          <div className="md:hidden">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              <Menu className="h-6 w-6" />
            </Button>
          </div>

          {/* Left Nav */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium tracking-wide">
            <Link href="/shop" className="hover:text-accent transition-colors">SHOP</Link>
            <Link href="/gallery" className="hover:text-accent transition-colors">GALLERY</Link>
          </nav>

          {/* Logo */}
          <Link href="/" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <h1 className="font-serif text-2xl md:text-3xl font-bold tracking-tighter">
              VISIONST48
            </h1>
          </Link>

          {/* Right Nav */}
          <div className="flex items-center gap-4">
            <nav className="hidden md:flex items-center gap-8 text-sm font-medium tracking-wide mr-4">
              <Link href="/community" className="hover:text-accent transition-colors">COMMUNITY</Link>
              <Link href="/resources" className="hover:text-accent transition-colors">RESOURCES</Link>
              <Link href="/contact" className="hover:text-accent transition-colors">CONTACT</Link>
            </nav>
            <Button 
              variant="ghost" 
              size="icon" 
              className="hover:text-accent"
              onClick={() => toast.info("Search coming soon", { description: "We're building a powerful search experience for you." })}
            >
              <Search className="h-5 w-5" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              className="relative hover:text-accent"
              onClick={() => setIsCartOpen(true)}
            >
              <ShoppingBag className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-accent text-accent-foreground text-xs flex items-center justify-center font-bold">
                  {totalItems}
                </span>
              )}
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative h-[85vh] w-full overflow-hidden bg-foreground text-background">
          {/* Hero Carousel with rotating images */}
          <HeroCarousel 
            images={[
              'https://files.manuscdn.com/user_upload_by_module/session_file/97710189/BDwHDIjeZyTPDxVe.png', // Beyond Possible tiger
              'https://files.manuscdn.com/user_upload_by_module/session_file/97710189/fXhyVvMuzSSrIIdY.png', // RoseFall emblem
              'https://files.manuscdn.com/user_upload_by_module/session_file/97710189/LKTMreBLYBNrtsNX.png', // Beyond Possible typography
              'https://files.manuscdn.com/user_upload_by_module/session_file/97710189/qUNKezZvrvjSwejv.png', // RoseFallen navy
              'https://files.manuscdn.com/user_upload_by_module/session_file/97710189/oblCuVXjrHcqojDR.png', // RoseFallen green
              'https://files.manuscdn.com/user_upload_by_module/session_file/97710189/PTAxJDoxSeQkwrMN.png', // San Gabriel Valley
            ]}
            interval={10000}
          />
          
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-xs tracking-widest uppercase opacity-70 animate-bounce z-10">
            Scroll to Discover
          </div>
        </section>

        {/* Category Filters */}
        <section className="py-12 border-b border-border">
          <div className="container">
            <FilterPanel
              categories={categoryTabs}
              activeCategory={activeTab}
              onCategoryChange={setActiveTab}
              productCount={filteredProducts.length}
            />
          </div>
        </section>

        {/* Product Grid */}
        <section className="py-12 md:py-20 bg-[#1a0f14] relative overflow-hidden">
          {/* RoseFall Background Overlay */}
          <div 
            className="absolute inset-0 opacity-20 md:opacity-25 bg-cover bg-center bg-no-repeat bg-fixed"
            style={{
              backgroundImage: `url('https://files.manuscdn.com/user_upload_by_module/session_file/97710189/qUNKezZvrvjSwejv.png')`,
              backgroundBlendMode: 'overlay'
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#1a0f14]/80 to-[#1a0f14]" />
          <div className="container relative z-10">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-8 md:mb-12">
              <div>
                <h3 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold text-white">New Arrivals</h3>
                {productsData && (
                  <p className="text-white/70 mt-1 md:mt-2 text-sm md:text-base">
                    {filteredProducts.length} products available
                  </p>
                )}
              </div>
              <div className="flex items-center gap-4 w-full md:w-auto">
                {/* Sort Dropdown */}
                <div className="flex items-center gap-2 flex-1 md:flex-initial">
                  <span className="text-white/70 text-sm whitespace-nowrap">Sort by:</span>
                  <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
                    <SelectTrigger className="w-full md:w-[180px] bg-white/10 border-white/20 text-white hover:bg-white/20 focus:ring-white/30">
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
                <a 
                  href="/shop" 
                  className="hidden md:flex items-center gap-2 text-sm font-medium text-white/80 hover:text-accent transition-colors group whitespace-nowrap"
                >
                  View All <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </a>
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-8 sm:gap-y-12">
              {productsLoading ? (
                // Loading skeletons
                Array.from({ length: 8 }).map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))
              ) : filteredProducts.length > 0 ? (
                filteredProducts.map((product) => (
                  <ProductCard 
                    key={product.id} 
                    product={product}
                  />
                ))
              ) : (
                <div className="col-span-full text-center py-12 text-white/60">
                  <p>No products found in this category.</p>
                </div>
              )}
            </div>
            
            <div className="mt-8 md:mt-12 text-center md:hidden">
              <Link href="/shop">
                <Button variant="outline" className="w-full rounded-none border-white text-white hover:bg-white hover:text-[#1a0f14] h-12 text-base">
                  View All Products
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Brand Philosophy (Editorial Style) */}
        <section className="py-24 bg-secondary text-secondary-foreground overflow-hidden">
          <div className="container">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div className="relative aspect-square lg:aspect-[4/5] bg-muted overflow-hidden">
                <img 
                  src={(() => {
                    const galleryImages = [
                      "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/MxTENoEwkrIfnFlk.png",
                      "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/vJgBwjGjqOwisnMd.png",
                      "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/JVVHWepbafsORCNc.png",
                      "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/PsrKQXGOqdJgabrt.png",
                      "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/iBtUHkMyLrXvxEWt.png",
                      "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/xgpqvfnJuLvmsKNM.png",
                      "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/VKqKyAkBVzSiUCtB.png",
                      "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/UPigVqeEgGcMTcvq.png"
                    ];
                    return galleryImages[Math.floor(Math.random() * galleryImages.length)];
                  })()}
                  alt="VisionSt48 Design Gallery"
                  className="w-full h-full object-cover"
                />
                {/* Decorative elements */}
                <div className="absolute -bottom-8 -right-8 w-32 h-32 border-2 border-accent/30 hidden lg:block"></div>
                <div className="absolute -top-8 -left-8 w-32 h-32 border-2 border-foreground/10 hidden lg:block"></div>
              </div>
              
              <div className="space-y-8">
                <span className="text-accent font-bold tracking-widest uppercase text-sm">The Vision</span>
                <h3 className="font-serif text-4xl md:text-6xl font-bold leading-tight">
                  Crafting Miracles in <span className="italic text-foreground/70">Dim Light</span>
                </h3>
                <div className="space-y-6 text-lg leading-relaxed text-muted-foreground">
                  <p>
                    VisionSt48 represents the seed of our connection to infinite possibility and agency through creation. We celebrate the communities which only existed because our ancestors were able to thread the needle—honoring the cosmic impossibility of our existence.
                  </p>
                  <p>
                    Our multi-faceted mindfulness platform includes an 84-day journal, music, design, tutorials, poetry, and open source resources—all designed to help you build tomorrow in the now.
                  </p>
                </div>
                <Link href="/portfolio">
                  <Button variant="outline" className="rounded-none border-foreground text-foreground hover:bg-foreground hover:text-background h-12 px-8 text-base tracking-wide mt-4">
                    EXPLORE OUR WORK
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Collections Showcase */}
        <section className="py-24">
          <div className="container" style={{display: 'none'}}>
            <div className="text-center mb-16">
              <span className="text-accent font-bold tracking-widest uppercase text-sm mb-2 block">Explore</span>
              <h3 className="font-serif text-4xl md:text-5xl font-bold">The Collections</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-[800px] md:h-[600px]">
              <Link 
                href="/shop"
                className="relative group h-full bg-muted overflow-hidden block"
              >
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10"></div>
                <div className="absolute bottom-8 left-8 z-20 text-white">
                  <h4 className="font-serif text-3xl mb-2">Elevate</h4>
                  <p className="mb-4 opacity-90">Essentials for your daily practice</p>
                  <span className="inline-block border-b border-white pb-1 text-sm font-bold tracking-widest uppercase group-hover:text-accent group-hover:border-accent transition-colors">Shop Collection</span>
                </div>
              </Link>
              
              <div className="grid grid-rows-2 gap-4 h-full">
                <Link 
                  href="/shop"
                  className="relative group bg-muted overflow-hidden block"
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10"></div>
                  <div className="absolute bottom-8 left-8 z-20 text-white">
                    <h4 className="font-serif text-2xl mb-1">DEI Collection</h4>
                    <p className="text-sm opacity-90">Do Everything Imaginable</p>
                  </div>
                </Link>
                <Link 
                  href="/shop"
                  className="relative group bg-muted overflow-hidden block"
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10"></div>
                  <div className="absolute bottom-8 left-8 z-20 text-white">
                    <h4 className="font-serif text-2xl mb-1">Journals</h4>
                    <p className="text-sm opacity-90">84 Days of Reflection</p>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Instagram Community Section */}
        <section className="py-24 bg-secondary">
          <div className="container">
            <div className="text-center mb-12">
              <span className="text-accent font-bold tracking-widest uppercase text-sm mb-2 block">Community</span>
              <h3 className="font-serif text-4xl md:text-5xl font-bold mb-4">Join the Conversation</h3>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Follow us on Instagram for daily mindfulness inspiration, behind-the-scenes content, and community highlights.
              </p>
            </div>
            
            {/* Community Highlights */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              <a 
                href="https://www.instagram.com/visionst48/"
                target="_blank"
                rel="noopener noreferrer"
                className="group p-8 bg-background/50 border border-border/30 text-center hover:border-accent/50 transition-all"
              >
                <Instagram className="h-10 w-10 mx-auto mb-4 text-accent" />
                <h4 className="font-serif text-xl font-bold mb-2">Instagram</h4>
                <p className="text-sm text-muted-foreground">Daily mindfulness inspiration & behind-the-scenes</p>
                <span className="text-accent text-sm font-medium mt-3 inline-block">@visionst48</span>
              </a>
              <Link 
                href="/portfolio"
                className="group p-8 bg-background/50 border border-border/30 text-center hover:border-accent/50 transition-all block" style={{display: 'none'}}
              >
                <div className="h-10 w-10 mx-auto mb-4 flex items-center justify-center">
                  <span className="text-accent text-2xl font-serif font-bold">P</span>
                </div>
                <h4 className="font-serif text-xl font-bold mb-2">Portfolio</h4>
                <p className="text-sm text-muted-foreground">Explore our creative work across design, music & poetry</p>
                <span className="text-accent text-sm font-medium mt-3 inline-block">View Portfolio →</span>
              </Link>
              <Link 
                href="/resources"
                className="group p-8 bg-background/50 border border-border/30 text-center hover:border-accent/50 transition-all block"
              >
                <div className="h-10 w-10 mx-auto mb-4 flex items-center justify-center">
                  <span className="text-accent text-2xl font-serif font-bold">R</span>
                </div>
                <h4 className="font-serif text-xl font-bold mb-2">Resources</h4>
                <p className="text-sm text-muted-foreground">40+ curated tools for mindful living & community building</p>
                <span className="text-accent text-sm font-medium mt-3 inline-block">Browse Resources →</span>
              </Link>
            </div>
            
            <div className="text-center">
              <a 
                href="https://www.instagram.com/visionst48/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 bg-foreground text-background px-8 py-4 font-bold tracking-wide hover:bg-accent transition-colors"
              >
                <Instagram className="h-5 w-5" />
                FOLLOW @VISIONST48
              </a>
            </div>
          </div>
        </section>

        {/* Blog Section */}
        <HomeBlogPreview />

        {/* Newsletter */}
        <section className="py-24 bg-primary text-primary-foreground">
          <div className="container max-w-4xl text-center relative z-10">
            <h3 className="font-serif text-4xl md:text-5xl font-bold mb-6">Join the Movement</h3>
            <p className="text-lg md:text-xl opacity-90 mb-10 max-w-2xl mx-auto">
              Subscribe for mindfulness insights, early access to new drops, and community updates.
            </p>
            
            <form className="flex flex-col md:flex-row gap-4 max-w-md mx-auto">
              <Input 
                type="email" 
                placeholder="Enter your email" 
                className="bg-background text-foreground border-none h-12 rounded-none focus-visible:ring-accent"
              />
              <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-none h-12 px-8 font-bold tracking-wide">
                SUBSCRIBE
              </Button>
            </form>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-foreground text-background pt-20 pb-10 border-t border-white/10">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
            <div className="md:col-span-1">
              <h2 className="font-serif text-2xl font-bold tracking-tighter mb-6">VISIONST48</h2>
              <p className="text-white/60 text-sm leading-relaxed mb-6">
                Design · Mindfulness · Community Resilience
              </p>
              <div className="flex gap-4">
                <a 
                  href="https://www.instagram.com/visionst48/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  aria-label="Follow us on Instagram"
                >
                  <Button variant="ghost" size="icon" className="text-white hover:text-accent hover:bg-white/10 rounded-full h-8 w-8">
                    <Instagram className="h-4 w-4" />
                  </Button>
                </a>
              </div>
              <p className="text-white/50 text-xs mt-4">@visionst48</p>
            </div>
            
            <div>
              <h4 className="font-bold tracking-widest uppercase text-sm mb-6 text-accent">Shop</h4>
              <ul className="space-y-4 text-sm text-white/70">
                <li><Link href="/shop" className="hover:text-white transition-colors">All Products</Link></li>
                <li><Link href="/shop" className="hover:text-white transition-colors">Elevate Collection</Link></li>
                <li><Link href="/shop" className="hover:text-white transition-colors">DEI Collection</Link></li>
                <li><Link href="/shop" className="hover:text-white transition-colors">Journals</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold tracking-widest uppercase text-sm mb-6 text-accent">The Vision</h4>
              <ul className="space-y-4 text-sm text-white/70">

                <li><Link href="/blog" className="hover:text-white transition-colors">Blog</Link></li>
                <li><Link href="/resources" className="hover:text-white transition-colors">Resources</Link></li>
                <li><Link href="/gallery" className="hover:text-white transition-colors">Gallery</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold tracking-widest uppercase text-sm mb-6 text-accent">Support</h4>
              <ul className="space-y-4 text-sm text-white/70">
                <li><Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
                <li><a href="#" onClick={(e) => { e.preventDefault(); toast.info('Shipping & Returns info coming soon'); }} className="hover:text-white transition-colors">Shipping & Returns</a></li>
                <li><Link href="/faq" className="hover:text-white transition-colors">FAQ</Link></li>
                <li><a href="#" onClick={(e) => { e.preventDefault(); toast.info('Privacy Policy coming soon'); }} className="hover:text-white transition-colors">Privacy Policy</a></li>
              </ul>
            </div>
          </div>
          
          <Separator className="bg-white/10 mb-8" />
          
          <div className="flex flex-col md:flex-row justify-between items-center text-xs text-white/40">
            <p>© 2026 VisionSt48. All rights reserved. Let's Build.</p>
            <div className="flex gap-6 mt-4 md:mt-0">
              <a href="#" onClick={(e) => { e.preventDefault(); toast.info('Terms coming soon'); }} className="hover:text-white transition-colors">Terms</a>
              <a href="#" onClick={(e) => { e.preventDefault(); toast.info('Privacy Policy coming soon'); }} className="hover:text-white transition-colors">Privacy</a>
            </div>
          </div>
        </div>
      </footer>

      {/* Cart Drawer */}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />

      {/* Mobile Menu Drawer */}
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
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <span className="text-2xl">×</span>
                </Button>
              </div>
              <nav className="flex-1 overflow-y-auto p-6">
                <div className="flex flex-col gap-4">
                  <Link 
                    href="/shop" 
                    className="text-lg font-medium hover:text-accent transition-colors py-2"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    SHOP
                  </Link>

                  <Link 
                    href="/gallery" 
                    className="text-lg font-medium hover:text-accent transition-colors py-2"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    GALLERY
                  </Link>
                  <Separator className="my-2" />
                  <Link 
                    href="/community" 
                    className="text-lg font-medium hover:text-accent transition-colors py-2"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    COMMUNITY
                  </Link>
                  <Link 
                    href="/resources" 
                    className="text-lg font-medium hover:text-accent transition-colors py-2"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    RESOURCES
                  </Link>
                  <Link 
                    href="/contact" 
                    className="text-lg font-medium hover:text-accent transition-colors py-2"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    CONTACT
                  </Link>
                  <Link 
                    href="/blog" 
                    className="text-lg font-medium hover:text-accent transition-colors py-2"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    BLOG
                  </Link>
                </div>
              </nav>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function HomeBlogPreview() {
  const { data: blogPosts, isLoading } = trpc.webflow.blogPosts.useQuery();
  
  // Take first 3 posts
  const posts = blogPosts?.slice(0, 3) || [];
  
  // Fallback static articles if CMS is empty
  const fallbackArticles = [
    {
      title: "The Art of Elevating Your Daily Practice",
      category: "Mindfulness",
      readTime: "5 min read",
      excerpt: "Discover how small, intentional moments can transform your relationship with time, space, and self.",
      slug: "elevating-daily-practice"
    },
    {
      title: "Building Third Places",
      category: "Community",
      readTime: "3 min read",
      excerpt: "The importance of community spaces in fostering connection and growth in a digital age.",
      slug: "building-third-places"
    },
    {
      title: "Wearing Your Intentions",
      category: "Design",
      readTime: "4 min read",
      excerpt: "How mindful apparel becomes a daily reminder of your highest self and deepest values.",
      slug: "wearing-your-intentions"
    }
  ];

  const articles = posts.length > 0 ? posts.map((post: any) => ({
    title: post.title || post.name,
    category: post.category || "Mindfulness",
    readTime: `${Math.ceil((post.summary || post.postBody || "").length / 1000)} min read`,
    excerpt: post.summary || (post.postBody || "").substring(0, 150) + "...",
    slug: post.slug,
    image: post.image
  })) : fallbackArticles;

  return (
    <section className="py-24 bg-background border-t border-border">
      <div className="container">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 gap-4">
          <div>
            <span className="text-accent font-bold tracking-widest uppercase text-sm mb-2 block">The Blog</span>
            <h3 className="font-serif text-4xl md:text-5xl font-bold">Insights & Reflections</h3>
          </div>
          <Link href="/blog" className="flex items-center gap-2 text-sm font-medium hover:text-accent transition-colors group">
            View All Articles <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[16/10] bg-muted mb-6 rounded"></div>
                <div className="h-4 bg-muted rounded w-1/3 mb-3"></div>
                <div className="h-6 bg-muted rounded w-3/4 mb-3"></div>
                <div className="h-4 bg-muted rounded w-full"></div>
              </div>
            ))
          ) : (
            articles.map((article: any, i: number) => (
              <Link key={i} href={article.slug ? `/blog/${article.slug}` : "/blog"} className="group cursor-pointer block">
                <div className="aspect-[16/10] bg-secondary mb-6 overflow-hidden">
                  {article.image ? (
                    <img 
                      src={article.image} 
                      alt={article.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full bg-muted flex items-center justify-center text-muted-foreground group-hover:scale-105 transition-transform duration-500">
                      <span className="uppercase tracking-widest text-xs">Article Image</span>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-3 text-xs font-bold tracking-widest uppercase mb-3">
                  <span className="text-accent">{article.category}</span>
                  <span className="text-muted-foreground">•</span>
                  <span className="text-muted-foreground">{article.readTime}</span>
                </div>
                <h4 className="font-serif text-2xl font-bold mb-3 group-hover:text-accent transition-colors leading-tight">
                  {article.title}
                </h4>
                <p className="text-muted-foreground leading-relaxed">
                  {article.excerpt}
                </p>
              </Link>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
