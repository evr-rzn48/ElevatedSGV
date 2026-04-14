import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { toast } from "sonner";
import SiteHeader from "@/components/SiteHeader";
import { Link, useSearch, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CartDrawer from "@/components/CartDrawer";
import { useCart } from "@/contexts/CartContext";
import { trpc } from "@/lib/trpc";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Droplets,
  ExternalLink,
  Feather,
  Globe,
  Heart,
  Leaf,
  Menu,
  Search,
  Share2,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Star,
  Users,
  Wrench,
  X,
  FlaskConical,
  ChevronRight,
  Wind,
} from "lucide-react";
import {
  resources,
  categoryConfig,
  type ResourceCategory,
} from "@/data/resourcesData";

// ── Hero slide data ───────────────────────────────────────────────────────────

const heroSlides = [
  {
    id: "shop",
    image: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/BDwHDIjeZyTPDxVe.png",
    badge: "New Arrivals",
    headline: "Wear the Vision.",
    sub: "Mindfulness-forward apparel and accessories — designed to elevate your everyday.",
    cta: { label: "Shop Now", href: "/shop" },
    ctaSecondary: { label: "Community Resources", href: "/?tab=community" },
    accent: "text-amber-400",
    accentBg: "bg-amber-400",
  },
  {
    id: "water",
    image: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/LKTMreBLYBNrtsNX.png",
    badge: "Project Water Rights",
    headline: "Know What's in Your Water.",
    sub: "The SGV sits atop one of the most contaminated groundwater basins in the US. Chromium-6, PFAS, and four Superfund sites. Know your water.",
    cta: { label: "SGV Water Guide", href: "/water-quality" },
    ctaSecondary: { label: "Community Resources", href: "/?tab=community" },
    accent: "text-blue-400",
    accentBg: "bg-blue-400",
  },
  {
    id: "community",
    image: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/oblCuVXjrHcqojDR.png",
    badge: "Community Hub",
    headline: "We Rise Together.",
    sub: "Mutual aid networks, emergency resources, and community tools for the San Gabriel Valley.",
    cta: { label: "Explore Community", href: "#community-tab" },
    ctaSecondary: { label: "Mutual Aid", href: "/community/mutual-aid" },
    accent: "text-emerald-400",
    accentBg: "bg-emerald-400",
  },
  {
    id: "resources",
    image: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/fXhyVvMuzSSrIIdY.png",
    badge: "Resource Library",
    headline: "Knowledge Is Power.",
    sub: "88 curated tools spanning citizen science, ethical shopping, FOSS, and mindfulness.",
    cta: { label: "Browse Resources", href: "#resources-tab" },
    ctaSecondary: { label: "Touch Grass", href: "/community/touch-grass" },
    accent: "text-violet-400",
    accentBg: "bg-violet-400",
  },
  {
    id: "practice",
    image: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/PTAxJDoxSeQkwrMN.png",
    badge: "84-Day Journey",
    headline: "Build Tomorrow in the Now.",
    sub: "Daily mindfulness practices, creative frameworks, and the Touch Grass Initiative for grounded living.",
    cta: { label: "Start Your Journey", href: "/community/touch-grass" },
    ctaSecondary: { label: "Creative Council", href: "/community/creative-council" },
    accent: "text-rose-400",
    accentBg: "bg-rose-400",
  },
  {
    id: "sgv",
    image: "https://files.manuscdn.com/user_upload_by_module/session_file/97710189/LKTMreBLYBNrtsNX.png",
    badge: "San Gabriel Valley",
    headline: "Rooted in the SGV.",
    sub: "Environmental justice, local history, and community resilience — connecting land stewardship to personal practice.",
    cta: { label: "Emergency Directory", href: "/community/emergency" },
    ctaSecondary: { label: "Resources", href: "#resources-tab" },
    accent: "text-sky-400",
    accentBg: "bg-sky-400",
  },
];

// ── Community pillars ─────────────────────────────────────────────────────────

const pillars = [
  {
    id: "mutual-aid",
    href: "/community/mutual-aid",
    icon: Heart,
    label: "Mutual Aid",
    tagline: "Solidarity in the SGV",
    description:
      "Connect with mutual aid networks across the San Gabriel Valley. Find support, offer help, and participate in the gift economy that sustains our community.",
    color: "from-rose-900/40 to-rose-800/10",
    accent: "text-rose-400",
    badge: "11 Networks",
  },
  {
    id: "emergency",
    href: "/community/emergency",
    icon: AlertTriangle,
    label: "Emergency Directory",
    tagline: "Crisis resources, 24/7",
    description:
      "A searchable directory of 18+ SGV emergency services, health clinics, legal aid organizations, mental health crisis lines, and community support contacts.",
    color: "from-orange-900/40 to-orange-800/10",
    accent: "text-orange-400",
    badge: "18 Contacts",
  },
  {
    id: "touch-grass",
    href: "/community/touch-grass",
    icon: Leaf,
    label: "Touch Grass Initiative",
    tagline: "Mindful walking & land stewardship",
    description:
      "A practice of grounded presence — walking your neighborhood with intention, learning the land's history, and connecting environmental justice to personal mindfulness.",
    color: "from-emerald-900/40 to-emerald-800/10",
    accent: "text-emerald-400",
    badge: "84-Day Journey",
  },
  {
    id: "creative-council",
    href: "/community/creative-council",
    icon: Sparkles,
    label: "Creative Council",
    tagline: "Elevate · Integrate · Radiate · Cultivate",
    description:
      "The CC is our creative philosophy in practice. Explore the reading list, practice frameworks, and community of makers committed to building tomorrow in the now.",
    color: "from-violet-900/40 to-violet-800/10",
    accent: "text-violet-400",
    badge: "CC Framework",
  },
  {
    id: "water-quality",
    href: "/water-quality",
    icon: Droplets,
    label: "SGV Water Quality",
    tagline: "Know what's in your water",
    description:
      "The SGV sits atop one of the most contaminated groundwater basins in the US. Four Superfund sites, chromium-6, PFAS, and 1,4-dioxane. Know your water, test it, filter it.",
    color: "from-blue-900/40 to-blue-800/10",
    accent: "text-blue-400",
    badge: "Environmental Justice",
  },
  {
    id: "air-quality",
    href: "/air-quality",
    icon: Wind,
    label: "SGV Air Quality",
    tagline: "Breathe with awareness",
    description:
      "The SGV ranks among the worst air basins in the US. Ozone, PM2.5, diesel exhaust from the 10/60/210 freeways, and wildfire smoke create a compounding health burden. Know your air.",
    color: "from-orange-900/40 to-orange-800/10",
    accent: "text-orange-400",
    badge: "Environmental Justice",
  },
  {
    id: "blog",
    href: "/blog",
    icon: Feather,
    label: "Stories & Reflections",
    tagline: "Perspectives from the community",
    description:
      "Long-form writing, community voices, and reflections on mindfulness, environmental justice, and the practice of building a more intentional life.",
    color: "from-sky-900/40 to-sky-800/10",
    accent: "text-sky-400",
    badge: "Journal",
  },
];

// ── Resource quick-links ──────────────────────────────────────────────────────

const quickLinks = [
  { label: "Citizen Science", category: "citizen-science" as ResourceCategory, icon: FlaskConical },
  { label: "Open Source Tools", category: "foss" as ResourceCategory, icon: Wrench },
  { label: "Informed Shopping", category: "informed-shopping" as ResourceCategory, icon: ShoppingCart },
  { label: "Environmental Justice", category: "community" as ResourceCategory, icon: Globe },
  { label: "Mindfulness", category: "mindfulness" as ResourceCategory, icon: Leaf },
  { label: "Mutual Aid", category: "mutual-aid" as ResourceCategory, icon: Heart },
  { label: "Creative Practice", category: "creative-practice" as ResourceCategory, icon: Sparkles },
  { label: "Emergency", category: "emergency" as ResourceCategory, icon: AlertTriangle },
];

// ── Stats ─────────────────────────────────────────────────────────────────────

const stats = [
  { value: "88", label: "Curated Resources" },
  { value: "9", label: "Categories" },
  { value: "18+", label: "Emergency Contacts" },
  { value: "84", label: "Day Journey" },
];

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

export default function CommunityResourcesHome() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { totalItems } = useCart();

  // Hero carousel state
  const [heroIndex, setHeroIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [heroFading, setHeroFading] = useState(false);

  // Active main tab — synced to URL query params
  const searchString = useSearch();
  const [, setLocation] = useLocation();
  const urlParams = new URLSearchParams(searchString);
  const initialTab = urlParams.get("tab") === "community" ? "community" : "resources";
  const [activeTab, setActiveTab] = useState<"community" | "resources">(initialTab as any);

  // Resources tab state — synced to URL query params
  const initialCategory = (urlParams.get("category") as ResourceCategory) || "all";
  const [activeCategory, setActiveCategory] = useState<ResourceCategory>(initialCategory);
  const [searchQuery, setSearchQuery] = useState("");

  // Sync tab + category changes back to URL so links are shareable
  const updateUrl = (tab: string, category: string) => {
    const params = new URLSearchParams();
    if (tab !== "resources") params.set("tab", tab);
    if (category !== "all") params.set("category", category);
    const qs = params.toString();
    setLocation(qs ? `/?${qs}` : "/", { replace: true });
  };

  const handleTabChange = (tab: "community" | "resources") => {
    setActiveTab(tab);
    updateUrl(tab, tab === "community" ? "all" : activeCategory);
  };

  const handleCategoryChange = (category: ResourceCategory) => {
    setActiveCategory(category);
    updateUrl("resources", category);
  };

  // Build the shareable URL for a given category
  const getCategoryShareUrl = useCallback((cat: ResourceCategory): string => {
    const params = new URLSearchParams();
    if (cat !== "all") params.set("category", cat);
    const qs = params.toString();
    const base = window.location.origin;
    return qs ? `${base}/?${qs}` : `${base}/`;
  }, []);

  // Copy category deep-link to clipboard
  const handleShareCategory = useCallback((cat: ResourceCategory, label: string) => {
    const url = getCategoryShareUrl(cat);
    const doCopy = () => {
      toast.success("Link copied!", {
        description: `"${label}" resources link is ready to share.`,
        duration: 3000,
      });
    };
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(doCopy).catch(() => {
        const el = document.createElement("textarea");
        el.value = url;
        document.body.appendChild(el);
        el.select();
        document.execCommand("copy");
        document.body.removeChild(el);
        doCopy();
      });
    } else {
      const el = document.createElement("textarea");
      el.value = url;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      doCopy();
    }
  }, [getCategoryShareUrl]);

  // Featured products from Printify (for hero product tease)
  const { data: printifyData } = trpc.printify.products.useQuery({ limit: 6 });
  const featuredProducts = useMemo(
    () => (printifyData?.products || []).filter((p) => p.visible).slice(0, 3),
    [printifyData]
  );

  // Hero auto-advance
  useEffect(() => {
    if (heroPaused || heroSlides.length <= 1) return;
    const timer = setInterval(() => {
      setHeroFading(true);
      setTimeout(() => {
        setHeroIndex((prev) => (prev + 1) % heroSlides.length);
        setHeroFading(false);
      }, 600);
    }, 8000);
    return () => clearInterval(timer);
  }, [heroPaused]);

  const goToSlide = (idx: number) => {
    if (idx === heroIndex) return;
    setHeroFading(true);
    setTimeout(() => {
      setHeroIndex(idx);
      setHeroFading(false);
    }, 400);
  };

  // Handle CTA clicks that target tabs (also updates URL for shareability)
  const handleHeroCta = (href: string) => {
    if (href === "#community-tab" || href === "/?tab=community") {
      handleTabChange("community");
      document.getElementById("main-tabs")?.scrollIntoView({ behavior: "smooth" });
      return false;
    }
    if (href === "#resources-tab" || href === "/" || href.startsWith("/?tab=resources") || href.startsWith("/?category=")) {
      handleTabChange("resources");
      // parse category from href if present
      const hrefParams = new URLSearchParams(href.includes("?") ? href.split("?")[1] : "");
      const cat = hrefParams.get("category") as ResourceCategory | null;
      if (cat) handleCategoryChange(cat);
      document.getElementById("main-tabs")?.scrollIntoView({ behavior: "smooth" });
      return false;
    }
    return true;
  };

  // Filtered resources
  const filteredResources = useMemo(() => {
    let result =
      activeCategory === "all"
        ? resources
        : resources.filter((r) => r.category === activeCategory);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    return result;
  }, [activeCategory, searchQuery]);

  const featuredResources = useMemo(() => filteredResources.filter((r) => r.featured), [filteredResources]);
  const regularResources = useMemo(() => filteredResources.filter((r) => !r.featured), [filteredResources]);

  const currentSlide = heroSlides[heroIndex];

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground selection:bg-accent selection:text-accent-foreground">
      <SiteHeader onCartOpen={() => setIsCartOpen(true)} />

      <main className="flex-1">
        {/* ── Dynamic Hero ─────────────────────────────────────────────────── */}
        <section
          className="relative h-[88vh] min-h-[560px] w-full overflow-hidden bg-foreground text-background"
          onMouseEnter={() => setHeroPaused(true)}
          onMouseLeave={() => setHeroPaused(false)}
        >
          {/* Background image with crossfade */}
          {heroSlides.map((slide, idx) => (
            <div
              key={slide.id}
              className="absolute inset-0 transition-opacity duration-[1200ms] ease-in-out"
              style={{ opacity: idx === heroIndex ? 1 : 0, zIndex: idx === heroIndex ? 1 : 0 }}
            >
              <img
                src={slide.image}
                alt={slide.headline}
                className="w-full h-full object-cover"
                loading={idx === 0 ? "eager" : "lazy"}
              />
              {/* Gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent" />
            </div>
          ))}

          {/* Hero content */}
          <div
            className="absolute inset-0 z-10 flex flex-col justify-center"
            style={{
              opacity: heroFading ? 0 : 1,
              transition: "opacity 400ms ease-in-out",
            }}
          >
            <div className="container">
              <div className="max-w-2xl">
                <Badge className="mb-5 bg-white/10 text-white border-white/20 text-xs tracking-widest uppercase backdrop-blur-sm">
                  {currentSlide.badge}
                </Badge>
                <h1 className="font-serif text-5xl md:text-7xl font-bold tracking-tighter leading-none mb-5 text-white">
                  {currentSlide.headline.split(" ").map((word, i, arr) =>
                    i === arr.length - 1 ? (
                      <span key={i} className={currentSlide.accent}>{word}</span>
                    ) : (
                      <span key={i}>{word} </span>
                    )
                  )}
                </h1>
                <p className="text-lg md:text-xl text-white/70 max-w-xl leading-relaxed mb-8">
                  {currentSlide.sub}
                </p>
                <div className="flex flex-wrap gap-4">
                  {currentSlide.cta.href.startsWith("#") ? (
                    <Button
                      size="lg"
                      className={`${currentSlide.accentBg} text-black hover:opacity-90 gap-2 font-semibold`}
                      onClick={() => handleHeroCta(currentSlide.cta.href)}
                    >
                      {currentSlide.cta.label} <ArrowRight className="h-4 w-4" />
                    </Button>
                  ) : (
                    <Link href={currentSlide.cta.href}>
                      <Button size="lg" className={`${currentSlide.accentBg} text-black hover:opacity-90 gap-2 font-semibold`}>
                        {currentSlide.cta.label} <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  )}
                  {currentSlide.ctaSecondary.href.startsWith("#") ? (
                    <Button
                      size="lg"
                      variant="outline"
                      className="border-white/30 text-white hover:bg-white/10 gap-2"
                      onClick={() => handleHeroCta(currentSlide.ctaSecondary.href)}
                    >
                      {currentSlide.ctaSecondary.label}
                    </Button>
                  ) : (
                    <Link href={currentSlide.ctaSecondary.href}>
                      <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 gap-2">
                        {currentSlide.ctaSecondary.label}
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Slide indicators */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex gap-2">
            {heroSlides.map((slide, idx) => (
              <button
                key={slide.id}
                onClick={() => goToSlide(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === heroIndex ? "w-8 bg-white" : "w-2 bg-white/40 hover:bg-white/60"
                }`}
                aria-label={`Go to slide ${idx + 1}: ${slide.badge}`}
              />
            ))}
          </div>

          {/* Slide label strip */}
          <div className="absolute bottom-0 left-0 right-0 z-20 flex border-t border-white/10 overflow-x-auto">
            {heroSlides.map((slide, idx) => (
              <button
                key={slide.id}
                onClick={() => goToSlide(idx)}
                className={`flex-1 min-w-[80px] py-3 text-xs tracking-widest uppercase transition-all duration-300 ${
                  idx === heroIndex
                    ? "bg-white/15 text-white font-semibold backdrop-blur-sm"
                    : "text-white/40 hover:text-white/70 hover:bg-white/5"
                }`}
              >
                {slide.badge}
              </button>
            ))}
          </div>
        </section>

        {/* ── Stats Strip ──────────────────────────────────────────────────── */}
        {/* hidden across all pages per visual editor */}
        <section className="hidden border-b border-border/40 bg-muted/30">
          <div className="container py-5">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {stats.map(({ value, label }) => (
                <div key={label} className="text-center py-2">
                  <p className="text-3xl md:text-4xl font-bold font-serif text-accent">{value}</p>
                  <p className="text-xs text-muted-foreground uppercase tracking-widest mt-1">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
        {/* ── Divider ──────────────────────────────────────────────────────── */}
        <div className="relative h-px bg-gradient-to-r from-transparent via-border to-transparent" />

        {/* ── Project Water Rights Feature Strip ────────────────────────────── */}
        <section className="py-10 md:py-14 bg-gradient-to-br from-blue-950/60 via-background to-background border-b border-blue-900/20">
          <div className="container">
            <div className="flex flex-col md:flex-row md:items-center gap-8">
              {/* Left: Icon + Label */}
              <div className="flex-shrink-0 flex flex-col items-start gap-3">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20">
                    <Droplets className="h-7 w-7 text-blue-400" />
                  </div>
                  <div>
                    <p className="text-xs text-blue-400 uppercase tracking-widest font-medium">Environmental Justice</p>
                    <h2 className="font-serif text-2xl md:text-3xl font-bold tracking-tight">Project Water Rights</h2>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground max-w-sm leading-relaxed">
                  The SGV sits atop one of the most contaminated groundwater basins in the US — four EPA Superfund sites, chromium-6, PFAS, and 1,4-dioxane. Know what’s in your water. Test it. Filter it.
                </p>
                <div className="flex flex-wrap gap-3 mt-1">
                  <Link href="/water-quality">
                    <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white gap-2">
                      <Droplets className="h-4 w-4" />
                      SGV Water Guide
                    </Button>
                  </Link>
                  <a href="https://www.ewg.org/tapwater/" target="_blank" rel="noopener noreferrer">
                    <Button size="sm" variant="outline" className="border-blue-500/30 text-blue-300 hover:bg-blue-500/10 gap-2">
                      <ExternalLink className="h-4 w-4" />
                      EWG Tap Water DB
                    </Button>
                  </a>
                </div>
              </div>

              {/* Right: Contaminant quick stats */}
              <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: "Chromium-6", value: "3×", sub: "above EWG guideline", color: "text-red-400", bg: "bg-red-500/10 border-red-500/20" },
                  { label: "PFAS", value: "4+", sub: "compounds detected", color: "text-orange-400", bg: "bg-orange-500/10 border-orange-500/20" },
                  { label: "Superfund Sites", value: "4", sub: "in SGV groundwater", color: "text-yellow-400", bg: "bg-yellow-500/10 border-yellow-500/20" },
                  { label: "Contaminants", value: "15+", sub: "above health limits", color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/20" },
                ].map(({ label, value, sub, color, bg }) => (
                  <Link key={label} href="/water-quality">
                    <div className={`rounded-xl border p-4 cursor-pointer hover:scale-105 transition-transform ${bg}`}>
                      <p className={`text-2xl font-bold font-serif ${color}`}>{value}</p>
                      <p className="text-xs font-semibold mt-0.5">{label}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── Main Tabbed Content ─────────────────────────────────────────────────── */}
        <section className="py-8 md:py-10" id="main-tabs">
          <div className="container">
            <Tabs
              value={activeTab}
              onValueChange={(v) => handleTabChange(v as "community" | "resources")}
              className="w-full"
            >
              {/* Tab Header */}
              <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
                <div>
                  <p className="text-xs text-accent uppercase tracking-widest font-medium mb-2">
                    Community Resources Hub
                  </p>
                  <h2 className="font-serif text-3xl md:text-4xl font-bold tracking-tight">
                    {activeTab === "community" ? "Explore the Community" : "Resource Library"}
                  </h2>
                  <p className="text-muted-foreground mt-2 max-w-xl text-sm">
                    {activeTab === "community"
                      ? "Mutual aid, emergency preparedness, mindful land stewardship, and creative practice — all in one place."
                      : "88 curated tools for informed living, citizen science, open-source software, and community resilience."}
                  </p>
                </div>
                <TabsList className="h-auto p-1 bg-muted/50 rounded-xl self-start md:self-auto">
                  <TabsTrigger
                    value="community"
                    className="px-6 py-2.5 rounded-lg text-sm font-medium tracking-wide data-[state=active]:bg-background data-[state=active]:shadow-sm"
                  >
                    <Users className="h-4 w-4 mr-2" />
                    Community
                  </TabsTrigger>
                  <TabsTrigger
                    value="resources"
                    className="px-6 py-2.5 rounded-lg text-sm font-medium tracking-wide data-[state=active]:bg-background data-[state=active]:shadow-sm"
                  >
                    <BookOpen className="h-4 w-4 mr-2" />
                    Resources
                  </TabsTrigger>
                </TabsList>
              </div>

              {/* ── Community Tab ─────────────────────────────────────────── */}
              <TabsContent value="community" className="mt-0">
                {/* Community Pillars Grid */}
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 mb-14">
                  {pillars.map((pillar) => {
                    const Icon = pillar.icon;
                    return (
                      <Link key={pillar.id} href={pillar.href}>
                        <div
                          className={`group relative h-full rounded-xl border border-border/40 bg-gradient-to-br ${pillar.color} p-6 cursor-pointer hover:border-border/80 transition-all duration-300 hover:-translate-y-1`}
                        >
                          <div className="flex items-start justify-between mb-4">
                            <div className={`p-2.5 rounded-lg bg-background/10 ${pillar.accent}`}>
                              <Icon className="h-5 w-5" />
                            </div>
                            <Badge variant="outline" className="text-xs border-border/40 text-muted-foreground">
                              {pillar.badge}
                            </Badge>
                          </div>
                          <h3 className="font-serif text-lg font-bold mb-1">{pillar.label}</h3>
                          <p className={`text-xs font-medium mb-3 ${pillar.accent}`}>{pillar.tagline}</p>
                          <p className="text-sm text-muted-foreground leading-relaxed">{pillar.description}</p>
                          <div className={`mt-4 flex items-center gap-1 text-xs font-medium ${pillar.accent} opacity-0 group-hover:opacity-100 transition-opacity`}>
                            Explore <ChevronRight className="h-3 w-3" />
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>

                {/* Featured Products Tease */}
                {featuredProducts.length > 0 && (
                  <div className="rounded-2xl border border-border/40 bg-muted/20 p-8 mb-10">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <p className="text-xs text-accent uppercase tracking-widest font-medium mb-1">
                          From the Shop
                        </p>
                        <h3 className="font-serif text-2xl font-bold">Wear the Vision</h3>
                      </div>
                      <Link href="/shop">
                        <Button variant="outline" size="sm" className="gap-2">
                          View All <ArrowRight className="h-3 w-3" />
                        </Button>
                      </Link>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {featuredProducts.map((product) => {
                        const image = product.images?.[0]?.src;
                        const price = product.variants?.find((v: any) => v.is_enabled)?.price;
                        return (
                          <Link key={product.id} href={`/product/${product.id}`}>
                            <div className="group rounded-xl overflow-hidden border border-border/40 hover:border-border/80 transition-all duration-300 hover:-translate-y-1 bg-background">
                              {image && (
                                <div className="aspect-square overflow-hidden bg-muted">
                                  <img
                                    src={image}
                                    alt={product.title}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                  />
                                </div>
                              )}
                              <div className="p-4">
                                <p className="font-medium text-sm line-clamp-2">{product.title}</p>
                                {price && (
                                  <p className="text-accent font-semibold text-sm mt-1">
                                    ${(price / 100).toFixed(2)}
                                  </p>
                                )}
                              </div>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Quick Resource Links */}
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <h3 className="font-serif text-xl font-bold">Quick Resource Access</h3>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="gap-1 text-accent"
                      onClick={() => handleTabChange("resources")}
                    >
                      Browse All <ArrowRight className="h-3 w-3" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {quickLinks.map(({ label, category, icon: Icon }) => (
                      <button
                        key={category}
                        onClick={() => {
                          handleCategoryChange(category);
                          handleTabChange("resources");
                          document.getElementById("main-tabs")?.scrollIntoView({ behavior: "smooth" });
                        }}
                        className="group flex items-center gap-3 p-4 rounded-xl border border-border/40 hover:border-accent/40 hover:bg-accent/5 transition-all duration-200 text-left"
                      >
                        <Icon className="h-4 w-4 text-accent shrink-0" />
                        <span className="text-sm font-medium">{label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </TabsContent>

              {/* ── Resources Tab ─────────────────────────────────────────── */}
              <TabsContent value="resources" className="mt-0">
                {/* Search + Category Filter Row */}
                <div className="flex flex-col md:flex-row gap-4 mb-8">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search 88 resources…"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <div className="flex gap-2 flex-wrap items-center">
                    {(Object.keys(categoryConfig) as ResourceCategory[]).map((cat) => {
                      const cfg = categoryConfig[cat];
                      const isActive = activeCategory === cat;
                      return (
                        <div key={cat} className="relative group/cat flex items-center">
                          <Button
                            variant={isActive ? "default" : "outline"}
                            size="sm"
                            onClick={() => handleCategoryChange(cat)}
                            className="text-xs"
                          >
                            {cfg.label}
                            {cat !== "all" && (
                              <span className="ml-1.5 opacity-60">
                                {resources.filter((r) => r.category === cat).length}
                              </span>
                            )}
                          </Button>
                          {/* Share icon — always visible on active, hover-visible on others */}
                          <button
                            onClick={(e) => { e.stopPropagation(); handleShareCategory(cat, cfg.label); }}
                            title={`Copy link to "${cfg.label}" resources`}
                            className={[
                              "ml-1 p-1 rounded-md transition-all duration-150",
                              "text-muted-foreground hover:text-accent hover:bg-accent/10",
                              isActive
                                ? "opacity-100"
                                : "opacity-0 group-hover/cat:opacity-100 focus:opacity-100",
                            ].join(" ")}
                            aria-label={`Share ${cfg.label} category link`}
                          >
                            <Share2 className="h-3 w-3" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Result count */}
                <p className="text-sm text-muted-foreground mb-6">
                  {filteredResources.length === resources.length
                    ? `Showing all ${resources.length} resources`
                    : `${filteredResources.length} result${filteredResources.length !== 1 ? "s" : ""} found`}
                  {searchQuery && ` for "${searchQuery}"`}
                </p>

                {/* Featured Resources */}
                {featuredResources.length > 0 && (
                  <div className="mb-8">
                    <div className="flex items-center gap-2 mb-4">
                      <Star className="h-4 w-4 text-accent" />
                      <h3 className="font-semibold text-sm uppercase tracking-widest">Featured</h3>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      {featuredResources.map((resource) => (
                        <ResourceCard key={resource.title} resource={resource} featured />
                      ))}
                    </div>
                  </div>
                )}

                {/* All Resources */}
                {regularResources.length > 0 ? (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {regularResources.map((resource) => (
                      <ResourceCard key={resource.title} resource={resource} />
                    ))}
                  </div>
                ) : filteredResources.length === 0 ? (
                  <div className="text-center py-16 text-muted-foreground">
                    <BookOpen className="h-10 w-10 mx-auto mb-3 opacity-30" />
                    <p className="font-medium">No resources found</p>
                    <p className="text-sm mt-1">Try a different search term or category</p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-4"
                      onClick={() => { setSearchQuery(""); setActiveCategory("all"); }}
                    >
                      Clear filters
                    </Button>
                  </div>
                ) : null}

                {/* ── Suggest a Resource Form ─────────────────────────────── */}
                <SuggestResourceForm activeCategory={activeCategory} />
              </TabsContent>
            </Tabs>
          </div>
        </section>

        {/* ── Footer CTA Strip ─────────────────────────────────────────────── */}
        <section className="border-t border-border/40 bg-foreground text-background py-16">
          <div className="container">
            <div className="grid md:grid-cols-3 gap-8 text-center md:text-left">
              <div>
                <h3 className="font-serif text-2xl font-bold mb-2">Shop the Collection</h3>
                <p className="text-background/60 text-sm mb-4">
                  Mindfulness-forward apparel from the Etsy shop, now available directly on the site.
                </p>
                <Link href="/shop">
                  <Button size="sm" className="bg-accent text-accent-foreground hover:bg-accent/90 gap-2">
                    Visit Shop <ArrowRight className="h-3 w-3" />
                  </Button>
                </Link>
              </div>
              <div>
                <h3 className="font-serif text-2xl font-bold mb-2">Mutual Aid Network</h3>
                <p className="text-background/60 text-sm mb-4">
                  Find or offer support through SGV mutual aid networks and community organizations.
                </p>
                <Link href="/community/mutual-aid">
                  <Button size="sm" variant="outline" className="border-background/30 text-background hover:bg-background/10 gap-2">
                    Get Connected <Heart className="h-3 w-3" />
                  </Button>
                </Link>
              </div>
              <div>
                <h3 className="font-serif text-2xl font-bold mb-2">Touch Grass Initiative</h3>
                <p className="text-background/60 text-sm mb-4">
                  Start your 84-day mindful walking journey and connect with the land beneath your feet.
                </p>
                <Link href="/community/touch-grass">
                  <Button size="sm" variant="outline" className="border-background/30 text-background hover:bg-background/10 gap-2">
                    Begin Journey <Leaf className="h-3 w-3" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ResourceCard sub-component
// ─────────────────────────────────────────────────────────────────────────────

function ResourceCard({ resource, featured = false }: { resource: any; featured?: boolean }) {
  return (
    <div
      className={`group flex flex-col h-full rounded-xl border border-border/40 bg-card p-5 hover:border-border/80 hover:shadow-md transition-all duration-300 ${
        featured ? "bg-gradient-to-br from-accent/5 to-transparent border-accent/20" : ""
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="p-2 rounded-lg bg-muted text-accent">{resource.icon}</div>
        {featured && (
          <Badge className="bg-accent/10 text-accent border-accent/20 text-xs">Featured</Badge>
        )}
      </div>
      <h4 className="font-semibold text-sm mb-2 leading-snug">{resource.title}</h4>
      <p className="text-xs text-muted-foreground leading-relaxed flex-1">{resource.description}</p>
      <div className="flex flex-wrap gap-1.5 mt-3">
        {resource.tags.slice(0, 3).map((tag: string) => (
          <span
            key={tag}
            className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground"
          >
            {tag}
          </span>
        ))}
      </div>
      {resource.link && (
        <a
          href={resource.link}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
        >
          {resource.linkLabel || "Visit"} <ExternalLink className="h-3 w-3" />
        </a>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SuggestResourceForm sub-component
// ─────────────────────────────────────────────────────────────────────────────

function SuggestResourceForm({ activeCategory }: { activeCategory: string }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: "",
    url: "",
    description: "",
    category: activeCategory === "all" ? "" : activeCategory,
    submitterName: "",
    submitterEmail: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submitMutation = trpc.resourceSubmissions.submit.useMutation({
    onSuccess: () => {
      toast.success("Thank you for your suggestion!", {
        description: "We'll review it and add it to the library if it's a good fit.",
        duration: 5000,
      });
      setForm({ title: "", url: "", description: "", category: "", submitterName: "", submitterEmail: "" });
      setErrors({});
      setOpen(false);
    },
    onError: (err) => {
      toast.error("Submission failed", { description: err.message });
    },
  });

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!form.title.trim() || form.title.length < 2) newErrors.title = "Title must be at least 2 characters.";
    if (!form.url.trim()) newErrors.url = "URL is required.";
    else {
      try { new URL(form.url); } catch { newErrors.url = "Please enter a valid URL (include https://)."; }
    }
    if (!form.category) newErrors.category = "Please select a category.";
    if (form.submitterEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.submitterEmail)) {
      newErrors.submitterEmail = "Please enter a valid email address.";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    submitMutation.mutate({
      title: form.title,
      url: form.url,
      description: form.description || undefined,
      category: form.category,
      submitterName: form.submitterName || undefined,
      submitterEmail: form.submitterEmail || undefined,
    });
  };

  const categoryOptions = [
    { value: "emergency", label: "Emergency & Crisis" },
    { value: "mutual-aid", label: "Mutual Aid" },
    { value: "mental-health", label: "Mental Health" },
    { value: "mindfulness", label: "Mindfulness & Wellness" },
    { value: "environment", label: "Environment & Land" },
    { value: "creative", label: "Creative Tools" },
    { value: "community", label: "Community & Organizing" },
    { value: "digital-tools", label: "Digital Tools" },
    { value: "education", label: "Education & Learning" },
  ];

  return (
    <div className="mt-12 border-t border-border/40 pt-10">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h3 className="font-serif text-xl font-bold">Know a great resource?</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Help grow the library — suggest a tool, organization, or link for the community.
          </p>
        </div>
        <Button
          variant={open ? "default" : "outline"}
          size="sm"
          className="gap-2 shrink-0"
          onClick={() => setOpen((v) => !v)}
        >
          <Sparkles className="h-3.5 w-3.5" />
          {open ? "Close" : "Suggest a Resource"}
        </Button>
      </div>

      {open && (
        <form
          onSubmit={handleSubmit}
          className="mt-6 rounded-xl border border-border/40 bg-card p-6 space-y-5"
        >
          <div className="grid md:grid-cols-2 gap-5">
            {/* Title */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Resource Name <span className="text-destructive">*</span></label>
              <Input
                placeholder="e.g. Crisis Text Line"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                className={errors.title ? "border-destructive" : ""}
              />
              {errors.title && <p className="text-xs text-destructive">{errors.title}</p>}
            </div>

            {/* URL */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium">URL <span className="text-destructive">*</span></label>
              <Input
                placeholder="https://example.org"
                value={form.url}
                onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))}
                className={errors.url ? "border-destructive" : ""}
              />
              {errors.url && <p className="text-xs text-destructive">{errors.url}</p>}
            </div>

            {/* Category */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Category <span className="text-destructive">*</span></label>
              <select
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                className={`w-full h-10 rounded-md border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring ${errors.category ? "border-destructive" : "border-input"}`}
              >
                <option value="">Select a category…</option>
                {categoryOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              {errors.category && <p className="text-xs text-destructive">{errors.category}</p>}
            </div>

            {/* Submitter Name */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Your Name <span className="text-muted-foreground text-xs">(optional)</span></label>
              <Input
                placeholder="Anonymous"
                value={form.submitterName}
                onChange={(e) => setForm((f) => ({ ...f, submitterName: e.target.value }))}
              />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Why is this resource helpful? <span className="text-muted-foreground text-xs">(optional)</span></label>
            <textarea
              placeholder="Briefly describe what this resource offers and who it helps…"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              rows={3}
              maxLength={1000}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
            />
            <p className="text-xs text-muted-foreground text-right">{form.description.length}/1000</p>
          </div>

          {/* Email */}
          <div className="space-y-1.5 max-w-sm">
            <label className="text-sm font-medium">Your Email <span className="text-muted-foreground text-xs">(optional — for follow-up)</span></label>
            <Input
              type="email"
              placeholder="you@example.com"
              value={form.submitterEmail}
              onChange={(e) => setForm((f) => ({ ...f, submitterEmail: e.target.value }))}
              className={errors.submitterEmail ? "border-destructive" : ""}
            />
            {errors.submitterEmail && <p className="text-xs text-destructive">{errors.submitterEmail}</p>}
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Button type="submit" disabled={submitMutation.isPending} className="gap-2">
              {submitMutation.isPending ? (
                <>Submitting…</>
              ) : (
                <><Sparkles className="h-3.5 w-3.5" /> Submit Suggestion</>
              )}
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <p className="text-xs text-muted-foreground ml-auto">
              All submissions are reviewed before being added to the library.
            </p>
          </div>
        </form>
      )}
    </div>
  );
}
