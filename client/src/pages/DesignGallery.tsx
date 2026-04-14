import SiteHeader from "@/components/SiteHeader";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, ArrowRight, ExternalLink, Instagram, X, ZoomIn } from "lucide-react";
import { useState, useCallback, useEffect } from "react";
import { Link } from "wouter";
import CartDrawer from "@/components/CartDrawer";
import { useCart } from "@/contexts/CartContext";

// Design gallery item type
interface DesignItem {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  collection: string;
  tags: string[];
  year: string;
  medium: string;
}

// Gallery data - SGV Community Resilience sticker designs
const galleryItems: DesignItem[] = [
  {
    id: "sgv-bright",
    title: "SGV Community Resilience — Bright",
    description: "A vibrant sticker design celebrating the San Gabriel Valley with bold green, red, and blue color layers. Features the VisionSt48 Community Resilience branding with the signature 'From the SGV with Love' tagline. The bright palette represents the energy and diversity of SGV communities.",
    imageUrl: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/MxTENoEwkrIfnFlk.png",
    collection: "SGV With Love",
    tags: ["sticker", "sgv", "community", "resilience", "bright"],
    year: "2026",
    medium: "Digital / Print-Ready Sticker",
  },
  {
    id: "sgv-earth",
    title: "SGV Community Resilience — Earth Tones",
    description: "A warm, earth-toned variation of the SGV Community Resilience sticker. Golden amber, burnt orange, and muted purple layers evoke the San Gabriel Valley's mountain landscapes and sunsets. The grounded palette speaks to the deep roots and enduring spirit of the community.",
    imageUrl: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/vJgBwjGjqOwisnMd.png",
    collection: "SGV With Love",
    tags: ["sticker", "sgv", "community", "resilience", "earth-tones"],
    year: "2026",
    medium: "Digital / Print-Ready Sticker",
  },
  {
    id: "i-rose-from-the-rose",
    title: "I Rose From the Rose",
    description: "Gold-textured poster featuring the iconic '48' lettering arranged in a circular formation around a red rose. A meditation on growth, resilience, and the beauty that emerges from struggle. The metallic texture and bold composition make this a statement piece.",
    imageUrl: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/JVVHWepbafsORCNc.png",
    collection: "Poster Prints",
    tags: ["poster", "rose", "gold", "resilience", "48"],
    year: "2026",
    medium: "Poster Print / Archival",
  },
  {
    id: "sgv-mountains-roses",
    title: "San Gabriel Valley — Mountains & Roses",
    description: "Landscape design celebrating the San Gabriel Valley with stylized mountain silhouettes in green, red, and black, adorned with gold-outlined roses. A tribute to the valley's natural beauty, cultural richness, and the resilience of its communities.",
    imageUrl: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/PsrKQXGOqdJgabrt.png",
    collection: "SGV With Love",
    tags: ["poster", "sgv", "mountains", "roses", "landscape"],
    year: "2026",
    medium: "Poster Print / Archival",
  },
  {
    id: "sgv-range-gold",
    title: "SGV Range — Gold Emblem",
    description: "Minimalist gold geometric design featuring the signature VisionSt48 chevron and diamond emblem. Clean lines and sacred geometry representing clarity of vision and the mountain ranges that define the San Gabriel Valley.",
    imageUrl: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/iBtUHkMyLrXvxEWt.png",
    collection: "Poster Prints",
    tags: ["poster", "emblem", "gold", "geometry", "minimalist"],
    year: "2026",
    medium: "Poster Print / Archival",
  },
  {
    id: "sgv-range-lightning",
    title: "SGV Range — Lightning Storm",
    description: "Dramatic poster featuring the VisionSt48 emblem set against a purple lightning storm sky with tree silhouettes. Raw energy meets intentional design — a visual representation of the creative force behind community resilience.",
    imageUrl: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/xgpqvfnJuLvmsKNM.png",
    collection: "Poster Prints",
    tags: ["poster", "lightning", "storm", "energy", "purple"],
    year: "2026",
    medium: "Poster Print / Archival",
  },
  {
    id: "beyond-possible-community",
    title: "Beyond Possible — Community Resilience",
    description: "Coral-toned poster with 'Beyond Possible' typography in the VisionSt48 chevron, featuring an illustrated figure and Community Resilience branding. A call to transcend limitations and embrace the power of collective vision.",
    imageUrl: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/VKqKyAkBVzSiUCtB.png",
    collection: "Beyond Possible",
    tags: ["poster", "beyond-possible", "community", "coral"],
    year: "2026",
    medium: "Poster Print / Archival",
  },
  {
    id: "visionst48-beyond-possible",
    title: "VisionSt48 — Beyond Possible",
    description: "Bold black poster with the VisionSt48 emblem in silver and gold, a rose emerging from the center diamond, and 'Beyond Possible' in striking red. The definitive brand statement — where vision meets action.",
    imageUrl: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/UPigVqeEgGcMTcvq.png",
    collection: "Beyond Possible",
    tags: ["poster", "beyond-possible", "brand", "rose", "black"],
    year: "2026",
    medium: "Poster Print / Archival",
  },
  {
    id: "beyond-possible-rose-emblem",
    title: "Beyond Possible — Rose Emblem",
    description: "Elegant design featuring a hand-drawn rose with bud above the 'Beyond Possible' VisionSt48 branding. The white background lets the organic linework and warm tones breathe — a symbol of growth emerging from intention.",
    imageUrl: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/NHdXFSAKUNDWikWB.png",
    collection: "Beyond Possible",
    tags: ["poster", "beyond-possible", "rose", "emblem", "white"],
    year: "2026",
    medium: "Poster Print / Archival",
  },
  {
    id: "beyond-possible-martial-spirit",
    title: "Beyond Possible — Martial Spirit",
    description: "Dynamic composition featuring a martial artist mid-kick framed within the VisionSt48 chevron emblem, overlaid with a rose and 'Beyond Possible' branding. Discipline meets creative vision — embodying the Bruce Lee-inspired ethos of the brand.",
    imageUrl: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/nfGndHuPvmlncHZM.png",
    collection: "Beyond Possible",
    tags: ["poster", "beyond-possible", "martial-arts", "discipline", "black"],
    year: "2026",
    medium: "Poster Print / Archival",
  },
  {
    id: "beyond-possible-tiger",
    title: "Beyond Possible — Community Resilience (Tiger)",
    description: "Dynamic vintage-style graphic featuring a leaping tiger against flowing wave patterns. 'Beyond Possible' typography in red and white script overlays the powerful imagery, embodying the fierce determination and grace of community resilience. The dark background with gold border creates a striking, iconic composition.",
    imageUrl: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/BDwHDIjeZyTPDxVe.png",
    collection: "Beyond Possible",
    tags: ["poster", "hero", "tiger", "vintage", "waves", "community"],
    year: "2026",
    medium: "Poster Print / Archival",
  },
  {
    id: "rosefall-emblem",
    title: "RoseFall — Geometric Emblem",
    description: "Minimalist geometric design featuring the VisionSt48 chevron emblem with translucent layers revealing falling roses. Deep burgundy background with gold geometric framing creates an elegant, contemplative mood. The roses symbolize beauty emerging from surrender and the cycles of growth.",
    imageUrl: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/fXhyVvMuzSSrIIdY.png",
    collection: "Poster Prints",
    tags: ["poster", "hero", "roses", "geometry", "burgundy", "emblem"],
    year: "2026",
    medium: "Poster Print / Archival",
  },
  {
    id: "beyond-possible-text",
    title: "Beyond Possible — Typography Focus",
    description: "Bold typographic treatment of 'Beyond Possible' with the VisionSt48 emblem and a single rose emerging from the center. Black background emphasizes the gold geometric framing and red text. A powerful brand statement that puts the message front and center.",
    imageUrl: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/LKTMreBLYBNrtsNX.png",
    collection: "Beyond Possible",
    tags: ["poster", "hero", "typography", "rose", "black", "gold"],
    year: "2026",
    medium: "Poster Print / Archival",
  },
  {
    id: "rosefallen-navy",
    title: "RoseFallen — Navy Blooms",
    description: "Serene pattern design featuring scattered roses and stems floating across a deep navy blue textured background. The organic arrangement of blooms in various stages creates a contemplative, dreamlike atmosphere. A meditation on impermanence, beauty, and the natural cycles of growth and release.",
    imageUrl: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/qUNKezZvrvjSwejv.png",
    collection: "Poster Prints",
    tags: ["poster", "hero", "roses", "pattern", "navy", "serene"],
    year: "2026",
    medium: "Poster Print / Archival",
  },
  {
    id: "rosefallen-green",
    title: "RoseFallen — Emerald Blooms",
    description: "Tranquil pattern design with scattered roses drifting across a rich emerald green textured background. The subtle color shift from the navy version creates a different emotional resonance—growth, renewal, and the verdant cycles of nature. Same contemplative composition, new perspective.",
    imageUrl: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/oblCuVXjrHcqojDR.png",
    collection: "Poster Prints",
    tags: ["poster", "hero", "roses", "pattern", "green", "emerald"],
    year: "2026",
    medium: "Poster Print / Archival",
  },
  {
    id: "san-gabriel-valley",
    title: "San Gabriel Valley — Solidarity",
    description: "Powerful solidarity artwork featuring the Palestinian flag rendered in geometric chevron forms with scattered roses. Created to honor the San Gabriel Valley community and stand in solidarity with Palestine. The composition merges cultural symbolism with VisionSt48's visual language of resilience and hope.",
    imageUrl: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/PTAxJDoxSeQkwrMN.png",
    collection: "Community",
    tags: ["poster", "hero", "palestine", "solidarity", "roses", "flag"],
    year: "2026",
    medium: "Poster Print / Archival",
  },
];

// All unique collections
const collections = ["All", ...Array.from(new Set(galleryItems.map(item => item.collection)))];

export default function DesignGallery() {
  let { user } = useAuth();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { totalItems } = useCart();
  const [activeCollection, setActiveCollection] = useState("All");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const filteredItems = activeCollection === "All"
    ? galleryItems
    : galleryItems.filter(item => item.collection === activeCollection);

  const openLightbox = useCallback((index: number) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
  }, []);

  const nextImage = useCallback(() => {
    setLightboxIndex(prev => (prev + 1) % filteredItems.length);
  }, [filteredItems.length]);

  const prevImage = useCallback(() => {
    setLightboxIndex(prev => (prev - 1 + filteredItems.length) % filteredItems.length);
  }, [filteredItems.length]);

  // Keyboard navigation for lightbox
  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowRight") nextImage();
      if (e.key === "ArrowLeft") prevImage();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxOpen, closeLightbox, nextImage, prevImage]);

  const currentLightboxItem = filteredItems[lightboxIndex];

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground selection:bg-accent selection:text-accent-foreground">
      <SiteHeader onCartOpen={() => setIsCartOpen(true)} />

      <main className="flex-1">
        {/* Gallery Hero */}
        <section className="py-20 md:py-28 bg-foreground text-background">
          <div className="container text-center">
            <span className="text-accent font-bold tracking-[0.3em] uppercase text-sm mb-4 block">
              Portfolio
            </span>
            <h2 className="font-serif text-5xl md:text-7xl font-bold leading-[0.9] mb-6">
              Design <span className="italic text-accent">Gallery</span>
            </h2>
            <p className="text-white/60 max-w-2xl mx-auto text-lg leading-relaxed">
              Original designs by VisionSt48 — from sticker art to apparel graphics, 
              each piece carries the spirit of community resilience and mindful creation.
            </p>
          </div>
        </section>

        {/* Collection Filter */}
        <section className="py-8 border-b border-border sticky top-20 z-40 bg-background/95 backdrop-blur-sm">
          <div className="container">
            <div className="flex items-center gap-6 overflow-x-auto pb-2">
              {collections.map(collection => (
                <button
                  key={collection}
                  onClick={() => setActiveCollection(collection)}
                  className={`text-sm font-bold tracking-widest uppercase whitespace-nowrap transition-colors pb-2 border-b-2 ${
                    activeCollection === collection
                      ? "text-accent border-accent"
                      : "text-muted-foreground border-transparent hover:text-foreground"
                  }`}
                >
                  {collection}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Gallery Grid */}
        <section className="py-16 md:py-24">
          <div className="container">
            <div className="mb-8 text-sm text-muted-foreground">
              {filteredItems.length} {filteredItems.length === 1 ? "design" : "designs"} 
              {activeCollection !== "All" && ` in ${activeCollection}`}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-16">
              {filteredItems.map((item, index) => (
                <div key={item.id} className="group">
                  {/* Image Container */}
                  <div
                    className="relative aspect-[16/10] bg-secondary mb-6 overflow-hidden cursor-pointer border border-border/50"
                    onClick={() => openLightbox(index)}
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="absolute inset-0 w-full h-full object-contain p-4 transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <div className="bg-white/90 text-black px-4 py-2 flex items-center gap-2 text-sm font-medium translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                        <ZoomIn className="h-4 w-4" />
                        View Full Size
                      </div>
                    </div>
                  </div>

                  {/* Design Info */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 text-xs font-bold tracking-widest uppercase">
                      <span className="text-accent">{item.collection}</span>
                      <span className="text-muted-foreground">•</span>
                      <span className="text-muted-foreground">{item.year}</span>
                    </div>
                    <h3 className="font-serif text-2xl md:text-3xl font-bold leading-tight">
                      {item.title}
                    </h3>
                    <p className="text-muted-foreground leading-relaxed">
                      {item.description}
                    </p>
                    <div className="flex items-center gap-2 pt-2">
                      <span className="text-xs font-medium tracking-wider uppercase text-muted-foreground bg-secondary px-3 py-1">
                        {item.medium}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {item.tags.map(tag => (
                        <span
                          key={tag}
                          className="text-xs text-muted-foreground border border-border px-2 py-0.5"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredItems.length === 0 && (
              <div className="text-center py-24">
                <p className="text-muted-foreground text-lg">No designs found in this collection.</p>
              </div>
            )}
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-primary text-primary-foreground">
          <div className="container text-center max-w-3xl">
            <h3 className="font-serif text-3xl md:text-4xl font-bold mb-6">
              Wear the Vision
            </h3>
            <p className="text-primary-foreground/70 text-lg mb-8 leading-relaxed">
              Many of these designs are available on apparel, stickers, and accessories. 
              Explore the shop to find your favorite pieces and support community resilience.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/">
                <Button className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-none px-8 py-6 text-sm font-bold tracking-wider uppercase">
                  Shop the Collection
                </Button>
              </Link>
              <a href="https://www.instagram.com/visionst48/" target="_blank" rel="noopener noreferrer">
                <Button variant="outline" className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 rounded-none px-8 py-6 text-sm font-bold tracking-wider uppercase">
                  <Instagram className="h-4 w-4 mr-2" />
                  Follow @VisionSt48
                </Button>
              </a>
            </div>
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
                <a href="https://www.instagram.com/visionst48/" target="_blank" rel="noopener noreferrer" aria-label="Follow us on Instagram">
                  <Button variant="ghost" size="icon" className="text-white hover:text-accent hover:bg-white/10 rounded-full h-8 w-8">
                    <Instagram className="h-4 w-4" />
                  </Button>
                </a>
              </div>
            </div>
            <div>
              <h4 className="font-bold tracking-widest uppercase text-sm mb-6 text-accent">Shop</h4>
              <ul className="space-y-4 text-sm text-white/70">
                <li><Link href="/" className="hover:text-white transition-colors">All Products</Link></li>
                <li><Link href="/gallery" className="hover:text-white transition-colors">Design Gallery</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold tracking-widest uppercase text-sm mb-6 text-accent">The Vision</h4>
              <ul className="space-y-4 text-sm text-white/70">
                <li><Link href="/blog" className="hover:text-white transition-colors">Blog</Link></li>
                <li><Link href="/resources" className="hover:text-white transition-colors">Resources</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold tracking-widest uppercase text-sm mb-6 text-accent">Support</h4>
              <ul className="space-y-4 text-sm text-white/70">
                <li><Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
                <li><Link href="/faq" className="hover:text-white transition-colors">Shipping & Returns</Link></li>
                <li><Link href="/faq" className="hover:text-white transition-colors">FAQ</Link></li>
              </ul>
            </div>
          </div>
          <Separator className="bg-white/10 mb-8" />
          <div className="flex flex-col md:flex-row justify-between items-center text-xs text-white/40">
            <p>© 2026 VisionSt48. All rights reserved. Let's Build.</p>
            <div className="flex gap-6 mt-4 md:mt-0">
              <span className="hover:text-white transition-colors cursor-pointer">Terms</span>
              <span className="hover:text-white transition-colors cursor-pointer">Privacy</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Lightbox */}
      {lightboxOpen && currentLightboxItem && (
        <div className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center" onClick={closeLightbox}>
          {/* Close Button */}
          <button
            onClick={closeLightbox}
            className="absolute top-6 right-6 text-white/70 hover:text-white transition-colors z-10"
          >
            <X className="h-8 w-8" />
          </button>

          {/* Navigation Arrows */}
          {filteredItems.length > 1 && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); prevImage(); }}
                className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 text-white/50 hover:text-white transition-colors z-10"
              >
                <ArrowLeft className="h-10 w-10" />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); nextImage(); }}
                className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 text-white/50 hover:text-white transition-colors z-10"
              >
                <ArrowRight className="h-10 w-10" />
              </button>
            </>
          )}

          {/* Image */}
          <div className="max-w-5xl max-h-[85vh] w-full px-16" onClick={(e) => e.stopPropagation()}>
            <img
              src={currentLightboxItem.imageUrl}
              alt={currentLightboxItem.title}
              className="w-full h-full object-contain max-h-[70vh]"
            />
            <div className="text-center mt-6">
              <h3 className="text-white font-serif text-2xl font-bold">{currentLightboxItem.title}</h3>
              <p className="text-white/50 text-sm mt-2">{currentLightboxItem.collection} · {currentLightboxItem.year}</p>
            </div>
          </div>

          {/* Counter */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/40 text-sm">
            {lightboxIndex + 1} / {filteredItems.length}
          </div>
        </div>
      )}

      {/* Cart Drawer */}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </div>
  );
}
