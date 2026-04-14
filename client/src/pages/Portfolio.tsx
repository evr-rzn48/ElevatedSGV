import SiteHeader from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { MediaEmbed, type MediaItem, type MediaType } from "@/components/MediaEmbed";
import { ArrowRight,
  BookOpen,
  Brush,
  Instagram,
  Layers,
  Music,
  Palette,
  PenTool,
  X } from "lucide-react";
import { useState, useCallback } from "react";
import { Link } from "wouter";
import CartDrawer from "@/components/CartDrawer";
import { useCart } from "@/contexts/CartContext";

type PortfolioCategory = "all" | "design" | "poetry" | "music" | "art" | "mixed-media";

interface PortfolioItem {
  id: number;
  title: string;
  description: string;
  category: PortfolioCategory;
  image: string;
  tags: string[];
  link?: string;
  type: "image" | "text" | "audio" | "video";
  content?: string; // For poetry text, audio embed, etc.
}

const portfolioItems: PortfolioItem[] = [
  // Design
  {
    id: 1,
    title: "SGV Community Resilience — Bright",
    description: "Sticker design celebrating the San Gabriel Valley with vibrant green and red color palette. Part of the 'From the SGV with Love' collection.",
    category: "design",
    image: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/VIbFxQkfqLlJjPCT.png",
    tags: ["sticker", "SGV", "community"],
    type: "image",
  },
  {
    id: 2,
    title: "SGV Community Resilience — Earth Tones",
    description: "Warm earth-tone variant of the SGV Community Resilience sticker, evoking the natural landscape of the San Gabriel Valley mountains.",
    category: "design",
    image: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/aSfkfuXHNkFWxHAi.png",
    tags: ["sticker", "SGV", "earth-tones"],
    type: "image",
  },
  {
    id: 3,
    title: "Elevate Line — Brand Identity",
    description: "Core brand identity design for the Elevate (elv48) line. Minimalist typography meets intentional symbolism.",
    category: "design",
    image: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/txLaJfWFkHYBAVlU.jpg",
    tags: ["brand", "elevate", "identity"],
    type: "image",
  },
  {
    id: 4,
    title: "Integrate Collection — Visual System",
    description: "Visual design system for the Integrate (integr48) collection, blending geometric precision with organic flow.",
    category: "design",
    image: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/BMmlFibrMCJtWBpe.jpg",
    tags: ["brand", "integrate", "system"],
    type: "image",
  },
  // Poetry
  {
    id: 5,
    title: "Building Tomorrow",
    description: "A meditation on presence and intention. Written during the first phase of the 84-day journey.",
    category: "poetry",
    image: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/ODUGeqDYntnsTapY.jpg",
    tags: ["mindfulness", "presence", "intention"],
    type: "text",
    content: `We build tomorrow\nin the quiet of now,\nstone by stone,\nbreath by breath.\n\nNot in the rush\nof what could be,\nbut in the stillness\nof what is.\n\nEach thought a brick,\neach pause a window—\nletting light in\nwhere shadows grew.\n\nWe are architects\nof the unseen,\ncrafting worlds\nfrom the space between.`,
  },
  {
    id: 6,
    title: "Forty-Eight",
    description: "An exploration of the number that anchors our vision — 48 as symbol, as practice, as path.",
    category: "poetry",
    image: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/YzgeUTYHEbUXwYfP.jpg",
    tags: ["numerology", "vision", "path"],
    type: "text",
    content: `Forty-eight steps\nfrom shadow to light,\nforty-eight breaths\nbetween dusk and bright.\n\nA number that holds\nthe weight of intention,\na compass that points\nbeyond comprehension.\n\nIn every line we draw,\nin every word we speak,\nforty-eight reminds us:\nthe strong begin as meek.`,
  },
  {
    id: 7,
    title: "Resilience (SGV)",
    description: "A love letter to the San Gabriel Valley — its people, its mountains, its spirit of endurance.",
    category: "poetry",
    image: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/gkskQXhePijifVdP.jpg",
    tags: ["SGV", "community", "resilience"],
    type: "text",
    content: `From the valley floor\nto the mountain's crown,\nwe rise like smoke\nthat won't settle down.\n\nThrough fire and flood,\nthrough tremor and heat,\nthe SGV stands firm\non unshakable feet.\n\nWe are the roots\nthat grip the earth,\nthe seeds that know\ntheir infinite worth.`,
  },
  // Music
  {
    id: 8,
    title: "Ambient Meditation — Phase 1",
    description: "Ambient soundscape designed for the first 28 days of the mindfulness journey. Layered frequencies for deep focus.",
    category: "music",
    image: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/WbkHmmDMyOmpyywA.jpg",
    tags: ["ambient", "meditation", "phase-1"],
    type: "audio",
    // Add your SoundCloud or YouTube URL here
    content: "https://soundcloud.com/your-track-url", // Replace with actual URL
  },
  {
    id: 9,
    title: "Flow State — Beats for Practice",
    description: "Lo-fi instrumental beats crafted to accompany journaling, reflection, and creative work sessions.",
    category: "music",
    image: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/rblTXiqYBvmhLIJq.jpg",
    tags: ["lo-fi", "beats", "flow"],
    type: "audio",
    // Add your SoundCloud or YouTube URL here
    content: "https://soundcloud.com/your-track-url", // Replace with actual URL
  },
  // Art
  {
    id: 10,
    title: "The Alchemist's Garden",
    description: "Mixed digital and traditional art exploring transformation through nature imagery and sacred geometry.",
    category: "art",
    image: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/wdgfedEyCTYepjyq.jpg",
    tags: ["digital-art", "alchemy", "nature"],
    type: "image",
  },
  {
    id: 11,
    title: "Archetype Series — The Creator",
    description: "Part of the Jungian archetype series exploring the Creator's drive to manifest vision into reality.",
    category: "art",
    image: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/fPHAeEMbiBsfYoYq.jpg",
    tags: ["archetypes", "jung", "creator"],
    type: "image",
  },
  // Mixed Media
  {
    id: 12,
    title: "AlignFlow Journal — Prototype",
    description: "Physical prototype of the 84-day AlignFlow journal combining printed prompts, QR codes to audio meditations, and hand-drawn illustrations.",
    category: "mixed-media",
    image: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/xVoWERTNIeDdhsZu.jpg",
    tags: ["journal", "alignflow", "prototype"],
    type: "image",
  },
  // Poster Prints
  {
    id: 13,
    title: "I Rose From the Rose",
    description: "Gold-textured poster featuring the iconic '48' lettering arranged in a circular formation around a red rose. A meditation on growth, resilience, and the beauty that emerges from struggle. Available as poster print.",
    category: "art",
    image: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/JVVHWepbafsORCNc.png",
    tags: ["poster-print", "rose", "gold", "resilience"],
    type: "image",
  },
  {
    id: 14,
    title: "San Gabriel Valley — Mountains & Roses",
    description: "Landscape design celebrating the San Gabriel Valley with stylized mountain silhouettes in green, red, and black, adorned with gold-outlined roses. A tribute to the valley's natural beauty and cultural richness. Available as poster print.",
    category: "design",
    image: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/PsrKQXGOqdJgabrt.png",
    tags: ["poster-print", "SGV", "mountains", "roses"],
    type: "image",
  },
  {
    id: 15,
    title: "SGV Range — Gold Emblem",
    description: "Minimalist gold geometric design featuring the signature VisionSt48 chevron and diamond emblem. Clean lines and sacred geometry representing clarity of vision. Available as poster print.",
    category: "design",
    image: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/iBtUHkMyLrXvxEWt.png",
    tags: ["poster-print", "emblem", "gold", "geometry"],
    type: "image",
  },
  {
    id: 16,
    title: "SGV Range — Lightning Storm",
    description: "Dramatic poster featuring the VisionSt48 emblem set against a purple lightning storm sky with tree silhouettes. Raw energy meets intentional design. Available as poster print.",
    category: "art",
    image: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/xgpqvfnJuLvmsKNM.png",
    tags: ["poster-print", "lightning", "storm", "energy"],
    type: "image",
  },
  {
    id: 17,
    title: "Beyond Possible — Community Resilience",
    description: "Coral-toned poster with 'Beyond Possible' typography in the VisionSt48 chevron, featuring an illustrated figure and Community Resilience branding. A call to transcend limitations. Available as poster print.",
    category: "mixed-media",
    image: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/VKqKyAkBVzSiUCtB.png",
    tags: ["poster-print", "beyond-possible", "community"],
    type: "image",
  },
  {
    id: 18,
    title: "VisionSt48 — Beyond Possible",
    description: "Bold black poster with the VisionSt48 emblem in silver and gold, a rose emerging from the center diamond, and 'Beyond Possible' in striking red. The definitive brand statement. Available as poster print.",
    category: "art",
    image: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/UPigVqeEgGcMTcvq.png",
    tags: ["poster-print", "beyond-possible", "brand", "rose"],
    type: "image",
  },
  {
    id: 19,
    title: "Beyond Possible — Rose Emblem",
    description: "Elegant design featuring a hand-drawn rose with bud above the 'Beyond Possible' VisionSt48 branding. The white background lets the organic linework and warm tones breathe — a symbol of growth emerging from intention. Available as poster print.",
    category: "art",
    image: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/NHdXFSAKUNDWikWB.png",
    tags: ["poster-print", "beyond-possible", "rose", "emblem"],
    type: "image",
  },
  {
    id: 20,
    title: "Beyond Possible — Martial Spirit",
    description: "Dynamic composition featuring a martial artist mid-kick framed within the VisionSt48 chevron emblem, overlaid with a rose and 'Beyond Possible' branding. Discipline meets creative vision on a bold black background. Available as poster print.",
    category: "art",
    image: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/nfGndHuPvmlncHZM.png",
    tags: ["poster-print", "beyond-possible", "martial-arts", "discipline"],
    type: "image",
  },
];

const categoryConfig: Record<PortfolioCategory, { label: string; icon: React.ReactNode; description: string }> = {
  all: { label: "All Work", icon: <Layers className="h-4 w-4" />, description: "A complete view of our creative output across all disciplines." },
  design: { label: "Design", icon: <PenTool className="h-4 w-4" />, description: "Brand identity, stickers, apparel graphics, and visual systems." },
  poetry: { label: "Poetry", icon: <BookOpen className="h-4 w-4" />, description: "Words as practice — meditations, affirmations, and spoken truth." },
  music: { label: "Music", icon: <Music className="h-4 w-4" />, description: "Ambient soundscapes, lo-fi beats, and audio for mindful living." },
  art: { label: "Art", icon: <Brush className="h-4 w-4" />, description: "Digital and traditional art exploring consciousness and transformation." },
  "mixed-media": { label: "Mixed Media", icon: <Palette className="h-4 w-4" />, description: "Cross-disciplinary work blending physical and digital creation." },
};

export default function Portfolio() {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { totalItems } = useCart();
  const [activeCategory, setActiveCategory] = useState<PortfolioCategory>("all");
  const [selectedItem, setSelectedItem] = useState<PortfolioItem | null>(null);

  const filteredItems = activeCategory === "all"
    ? portfolioItems
    : portfolioItems.filter((item) => item.category === activeCategory);

  const closeLightbox = useCallback(() => setSelectedItem(null), []);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <SiteHeader onCartOpen={() => setIsCartOpen(true)} />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative py-24 md:py-32 bg-foreground text-background overflow-hidden">
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-0 left-0 w-full h-full bg-[url('https://files.manuscdn.com/user_upload_by_module/session_file/97710189/kaTCJYNZZgTLQPUW.jpg')] bg-cover bg-center"></div>
          </div>
          <div className="container relative z-10 text-center">
            <p className="text-xs tracking-[0.3em] uppercase mb-6 opacity-60">Creative Works</p>
            <h2 className="font-serif text-4xl md:text-7xl font-bold tracking-tight mb-6">
              The Portfolio
            </h2>
            <p className="text-lg md:text-xl max-w-3xl mx-auto opacity-70 font-sans leading-relaxed">
              Poetry, design, music, art, and mixed media — each piece is a practice in presence, 
              a meditation on what it means to build tomorrow in the now.
            </p>
          </div>
        </section>

        {/* Category Navigation */}
        <section className="py-8 border-b border-border sticky top-20 z-40 bg-background/95 backdrop-blur-sm">
          <div className="container">
            <div className="flex flex-wrap gap-3 justify-center">
              {(Object.keys(categoryConfig) as PortfolioCategory[]).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`flex items-center gap-2 px-5 py-2.5 text-xs tracking-widest uppercase font-medium border transition-all duration-200 ${
                    activeCategory === cat
                      ? "bg-foreground text-background border-foreground"
                      : "bg-transparent text-foreground border-border hover:border-foreground"
                  }`}
                >
                  {categoryConfig[cat].icon}
                  {categoryConfig[cat].label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Category Description */}
        <section className="py-8 bg-secondary/20">
          <div className="container text-center">
            <p className="text-muted-foreground max-w-xl mx-auto">
              {categoryConfig[activeCategory].description}
            </p>
          </div>
        </section>

        {/* Portfolio Grid */}
        <section className="py-16">
          <div className="container">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  className="group border border-border bg-card text-card-foreground hover:border-accent transition-all duration-300 cursor-pointer"
                  onClick={() => setSelectedItem(item)}
                >
                  {/* Image */}
                  <div className="aspect-[4/3] overflow-hidden bg-secondary/30 relative">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {/* Category Badge */}
                    <div className="absolute top-4 left-4 flex gap-2">
                      <span className="bg-foreground/80 text-background px-3 py-1 text-[10px] tracking-widest uppercase font-medium backdrop-blur-sm">
                        {item.category}
                      </span>
                      {item.tags.includes("poster-print") && (
                        <span className="bg-accent/90 text-accent-foreground px-3 py-1 text-[10px] tracking-widest uppercase font-medium backdrop-blur-sm">
                          Poster Print
                        </span>
                      )}
                    </div>
                    {/* Type indicator */}
                    {item.type === "text" && (
                      <div className="absolute inset-0 bg-foreground/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <BookOpen className="h-8 w-8 text-background" />
                      </div>
                    )}
                    {item.type === "audio" && (
                      <div className="absolute inset-0 bg-foreground/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Music className="h-8 w-8 text-background" />
                      </div>
                    )}
                  </div>
                  {/* Content */}
                  <div className="p-6">
                    <h3 className="font-serif text-xl font-bold mb-2 group-hover:text-accent transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed mb-4 line-clamp-2">
                      {item.description}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {item.tags.map((tag) => (
                        <span key={tag} className="text-[10px] tracking-wider uppercase text-muted-foreground border border-border px-2 py-1">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredItems.length === 0 && (
              <div className="text-center py-20">
                <p className="text-muted-foreground text-lg">No items in this category yet. Check back soon.</p>
              </div>
            )}
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-primary text-primary-foreground">
          <div className="container text-center">
            <h3 className="font-serif text-3xl md:text-4xl font-bold mb-4">Wear the Vision</h3>
            <p className="text-lg opacity-80 max-w-xl mx-auto mb-8 font-sans">
              Many of these designs live on our apparel. Each piece you wear carries intention, 
              community, and a commitment to building something meaningful.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/shop">
                <Button className="bg-primary-foreground text-primary hover:bg-primary-foreground/90 tracking-widest uppercase text-xs h-12 px-8">
                  Shop Collection <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/contact">
                <Button variant="outline" className="border-primary-foreground text-primary-foreground hover:bg-primary-foreground/10 tracking-widest uppercase text-xs h-12 px-8">
                  Collaborate With Us
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-foreground text-background py-16">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            <div>
              <h3 className="font-serif text-xl font-bold mb-4">VISIONST48</h3>
              <p className="text-sm opacity-60 leading-relaxed">Building tomorrow in the now. Mindful living through community, creativity, and conscious design.</p>
            </div>
            <div>
              <h4 className="text-xs tracking-widest uppercase font-medium mb-4 opacity-60">Explore</h4>
              <div className="space-y-2">
                <Link href="/" className="block text-sm opacity-80 hover:opacity-100 transition-opacity">Home</Link>
                <Link href="/shop" className="block text-sm opacity-80 hover:opacity-100 transition-opacity">Shop</Link>
                <Link href="/portfolio" className="block text-sm opacity-80 hover:opacity-100 transition-opacity">Portfolio</Link>
                <Link href="/gallery" className="block text-sm opacity-80 hover:opacity-100 transition-opacity">Gallery</Link>
              </div>
            </div>
            <div>
              <h4 className="text-xs tracking-widest uppercase font-medium mb-4 opacity-60">Community</h4>
              <div className="space-y-2">
                <Link href="/resources" className="block text-sm opacity-80 hover:opacity-100 transition-opacity">Resources</Link>
                <Link href="/faq" className="block text-sm opacity-80 hover:opacity-100 transition-opacity">FAQ</Link>
                <Link href="/contact" className="block text-sm opacity-80 hover:opacity-100 transition-opacity">Contact</Link>
              </div>
            </div>
            <div>
              <h4 className="text-xs tracking-widest uppercase font-medium mb-4 opacity-60">Connect</h4>
              <div className="flex gap-4">
                <a href="https://instagram.com/visionst48" target="_blank" rel="noopener noreferrer" className="opacity-60 hover:opacity-100 transition-opacity">
                  <Instagram className="h-5 w-5" />
                </a>
                <a href="https://ko-fi.com/48axiom" target="_blank" rel="noopener noreferrer" className="opacity-60 hover:opacity-100 transition-opacity">
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path d="M23.881 8.948c-.773-4.085-4.859-4.593-4.859-4.593H.723c-.604 0-.679.798-.679.798s-.082 7.324-.022 11.822c.164 2.424 2.586 2.672 2.586 2.672s8.267-.023 11.966-.049c2.438-.426 2.683-2.566 2.658-3.734 4.352.24 7.422-2.831 6.649-6.916zm-11.062 3.511c-1.246 1.453-4.011 3.976-4.011 3.976s-.121.119-.31.023c-.076-.057-.108-.09-.108-.09-.443-.441-3.368-3.049-4.034-3.954-.709-.965-1.041-2.7-.091-3.71.951-1.01 3.005-1.086 4.363.407 0 0 1.565-1.782 3.468-.963 1.904.82 1.832 3.011.723 4.311zm6.173.478c-.928.116-1.682.028-1.682.028V7.284h1.77s1.971.551 1.971 2.638c0 1.913-.985 2.667-2.059 3.015z"/></svg>
                </a>
                <a href="https://github.com/QuantumStillness" target="_blank" rel="noopener noreferrer" className="opacity-60 hover:opacity-100 transition-opacity">
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
                </a>
              </div>
              <p className="text-xs opacity-40 mt-6">From the SGV with Love</p>
            </div>
          </div>
          <div className="border-t border-background/10 mt-12 pt-8 text-center">
            <p className="text-xs opacity-40">&copy; {new Date().getFullYear()} VisionSt48. Community Resilience. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* Lightbox Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-[100] bg-foreground/95 flex items-center justify-center p-4" onClick={closeLightbox}>
          <div
            className="bg-background text-foreground max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-border"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Lightbox Header */}
            <div className="flex items-center justify-between p-6 border-b border-border">
              <div>
                <span className="text-[10px] tracking-widest uppercase text-muted-foreground">
                  {selectedItem.category}
                </span>
                <h3 className="font-serif text-2xl font-bold">{selectedItem.title}</h3>
              </div>
              <button onClick={closeLightbox} className="p-2 hover:bg-secondary/50 transition-colors">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Lightbox Content */}
            <div className="p-6">
              {selectedItem.type === "image" && (
                <img
                  src={selectedItem.image}
                  alt={selectedItem.title}
                  className="w-full max-h-[50vh] object-contain mb-6"
                />
              )}

              {selectedItem.type === "text" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <img
                    src={selectedItem.image}
                    alt={selectedItem.title}
                    className="w-full aspect-square object-cover"
                  />
                  <div className="flex items-center">
                    <pre className="font-serif text-lg leading-relaxed whitespace-pre-wrap italic">
                      {selectedItem.content}
                    </pre>
                  </div>
                </div>
              )}

              {selectedItem.type === "audio" && (
                <div className="space-y-6">
                  {selectedItem.content && selectedItem.content.includes("http") ? (
                    <MediaEmbed
                      item={{
                        id: selectedItem.id.toString(),
                        title: selectedItem.title,
                        description: selectedItem.description,
                        url: selectedItem.content,
                        type: selectedItem.content.includes("youtube") || selectedItem.content.includes("youtu.be") ? "youtube" : "soundcloud",
                        thumbnail: selectedItem.image,
                      }}
                    />
                  ) : (
                    <div className="text-center py-12">
                      <img
                        src={selectedItem.image}
                        alt={selectedItem.title}
                        className="w-64 h-64 object-cover mx-auto mb-8"
                      />
                      <div className="bg-secondary/30 border border-border p-8 max-w-md mx-auto">
                        <Music className="h-12 w-12 mx-auto mb-4 text-accent" />
                        <p className="text-muted-foreground text-sm">
                          Audio preview coming soon. Follow us on social media for release updates.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <p className="text-muted-foreground leading-relaxed mt-6">{selectedItem.description}</p>

              <div className="flex flex-wrap gap-2 mt-4">
                {selectedItem.tags.map((tag) => (
                  <span key={tag} className="text-[10px] tracking-wider uppercase text-muted-foreground border border-border px-2 py-1">
                    #{tag}
                  </span>
                ))}
              </div>

              {selectedItem.tags.includes("poster-print") && (
                <div className="mt-8 p-6 border border-accent/30 bg-accent/5">
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div>
                      <p className="font-serif text-lg font-bold">Available as Poster Print</p>
                      <p className="text-sm text-muted-foreground">High-quality archival print. Multiple sizes available.</p>
                    </div>
                    <Link href="/contact">
                      <Button className="bg-foreground text-background hover:bg-foreground/90 tracking-widest uppercase text-xs h-10 px-6">
                        Inquire About Print <ArrowRight className="ml-2 h-3 w-3" />
                      </Button>
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </div>
  );
}
