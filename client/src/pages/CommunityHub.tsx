import SiteHeader from "@/components/SiteHeader";
import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/contexts/CartContext";
import CartDrawer from "@/components/CartDrawer";
import { X,
  ArrowRight,
  Heart,
  BookOpen,
  AlertTriangle,
  Leaf,
  Users,
  Sparkles,
  Globe,
  Wrench,
  FlaskConical,
  ShoppingCart,
  ShoppingBag } from "lucide-react";
import { toast } from "sonner";

const pillars = [
  {
    id: "resources",
    href: "/community/resources",
    icon: BookOpen,
    label: "Resource Library",
    tagline: "88 curated tools",
    description:
      "Browse our full library of resources spanning informed shopping, citizen science, open-source software, mindfulness, and more.",
    color: "from-amber-900/40 to-amber-800/10",
    accent: "text-amber-400",
    badge: "Exploring Resources",
  },
  {
    id: "mutual-aid",
    href: "/community/mutual-aid",
    icon: Heart,
    label: "Mutual Aid",
    tagline: "Solidarity in the SGV",
    description:
      "Connect with mutual aid networks across the San Gabriel Valley & Beyond. Find support, offer help, and participate in the gift economy that sustains our community.",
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
      "A searchable directory of emergency services, health clinics, legal aid organizations, mental health crisis lines, and community support contacts.",
    color: "from-orange-900/40 to-orange-800/10",
    accent: "text-orange-400",
    badge: "Community Contacts",
  },
  {
    id: "touch-grass",
    href: "/community/touch-grass",
    icon: Leaf,
    label: "Touch Grass Initiative",
    tagline: "Mindful walking & land stewardship",
    description:
      "Building connections with nature in our community. An intentional walk through your neighborhood might inspire learning the land's history, and the invisible untold stories that shape the world around us.",
    color: "from-emerald-900/40 to-emerald-800/10",
    accent: "text-emerald-400",
    badge: "Build Bridges to Community",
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
];

const quickLinks = [
  { label: "Citizen Science", href: "/community/resources?category=citizen-science", icon: FlaskConical },
  { label: "Open Source Tools", href: "/community/resources?category=foss", icon: Wrench },
  { label: "Informed Shopping", href: "/community/resources?category=informed-shopping", icon: ShoppingCart },
  { label: "Environmental Justice", href: "/community/resources?category=community", icon: Globe },
  { label: "Mindfulness", href: "/community/resources?category=mindfulness", icon: Leaf },
  { label: "Mutual Aid", href: "/community/resources?category=mutual-aid", icon: Heart },
];

const stats = [
  { value: "626", label: "From the SGV with Love" },
  { value: "1", label: "Vision" },
  { value: "48", label: "Axiom" },
  { value: "0", label: "Limits" },
];

export default function CommunityHub() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { totalItems } = useCart();

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <SiteHeader onCartOpen={() => setIsCartOpen(true)} />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden bg-foreground text-background py-24 md:py-36">
          {/* Background texture */}
          <div className="absolute inset-0 opacity-5">
            <div className="absolute inset-0" style={{
              backgroundImage: "repeating-linear-gradient(45deg, currentColor 0, currentColor 1px, transparent 0, transparent 50%)",
              backgroundSize: "20px 20px",
            }} />
          </div>

          <div className="container relative z-10">
            <div className="max-w-3xl">
              <Badge className="mb-6 bg-accent/20 text-accent border-accent/30 text-xs tracking-widest uppercase">
                Community Hub
              </Badge>
              <h1 className="font-serif text-5xl md:text-7xl font-bold tracking-tighter leading-none mb-6">
                We Rise<br />
                <span className="text-accent">Together.</span>
              </h1>
              <p className="text-lg md:text-xl text-background/70 max-w-2xl leading-relaxed mb-8">
                The VisionSt48 Community Hub is a living directory of mutual aid networks, emergency resources,
                mindfulness practices, and tools for building a more just and connected San Gabriel Valley.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/community/resources">
                  <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90 gap-2">
                    Browse Resources <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/community/mutual-aid">
                  <Button size="lg" variant="outline" className="border-background/30 text-background hover:bg-background/10 gap-2">
                    Mutual Aid <Heart className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Stats strip */}
        <section className="border-y border-border/40 bg-muted/20">
          <div className="container py-6" style={{ display: "none" }}>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {stats.map(({ value, label }) => (
                <div key={label} className="text-center">
                  <p className="text-3xl md:text-4xl font-bold font-serif text-accent">{value}</p>
                  <p className="text-xs text-muted-foreground uppercase tracking-widest mt-1">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Five Pillars */}
        <section className="py-20">
          <div className="container">
            <div className="mb-12">
              <p className="text-xs text-accent uppercase tracking-widest font-medium mb-3">Five Pillars</p>
              <h2 className="font-serif text-3xl md:text-4xl font-bold tracking-tight">
                Explore the Community
              </h2>
              <p className="text-muted-foreground mt-3 max-w-xl">
                Each pillar connects a different dimension of community life — from emergency preparedness
                to creative practice, from mutual aid to mindful land stewardship.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {pillars.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <Link key={pillar.id} href={pillar.href}>
                    <div className={`group relative h-full rounded-xl border border-border/40 bg-gradient-to-br ${pillar.color} p-6 cursor-pointer hover:border-border/80 transition-all duration-300 hover:-translate-y-1`}>
                      <div className="flex items-start justify-between mb-4">
                        <div className={`p-2.5 rounded-lg bg-background/10 ${pillar.accent}`}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <Badge className="text-[10px] bg-background/10 text-foreground/70 border-border/30">
                          {pillar.badge}
                        </Badge>
                      </div>
                      <h3 className="font-serif text-xl font-bold mb-1">{pillar.label}</h3>
                      <p className={`text-xs font-medium tracking-wide mb-3 ${pillar.accent}`}>{pillar.tagline}</p>
                      <p className="text-sm text-muted-foreground leading-relaxed">{pillar.description}</p>
                      <div className={`flex items-center gap-1 mt-4 text-sm font-medium ${pillar.accent} opacity-0 group-hover:opacity-100 transition-opacity`}>
                        Explore <ArrowRight className="h-3.5 w-3.5" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* Quick Links by Category */}
        <section className="py-16 bg-muted/20 border-y border-border/40">
          <div className="container">
            <div className="mb-8">
              <p className="text-xs text-accent uppercase tracking-widest font-medium mb-2">Quick Access</p>
              <h2 className="font-serif text-2xl font-bold">Browse by Category</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {quickLinks.map(({ label, href, icon: Icon }) => (
                <Link key={label} href={href}>
                  <div className="group flex flex-col items-center gap-2 p-4 rounded-lg border border-border/40 bg-card/50 hover:border-accent/40 hover:bg-accent/5 transition-all cursor-pointer text-center">
                    <Icon className="h-5 w-5 text-muted-foreground group-hover:text-accent transition-colors" />
                    <span className="text-xs font-medium leading-tight">{label}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Mission statement */}
        <section className="py-20">
          <div className="container">
            <div className="max-w-3xl mx-auto text-center">
              <Users className="h-8 w-8 text-accent mx-auto mb-6" />
              <blockquote className="font-serif text-2xl md:text-3xl font-bold leading-snug mb-6">
                "A percentage of every purchase flows back into the community — through mutual aid, 
                environmental justice initiatives, and the networks that sustain us."
              </blockquote>
              <p className="text-muted-foreground text-sm mb-8 max-w-xl mx-auto">
                VisionSt48 is not just a brand — it is a commitment to building tomorrow in the now.
                The Community Hub is the living expression of that commitment.
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <Link href="/shop">
                  <Button variant="outline" className="gap-2">
                    Shop & Give Back <ShoppingBag className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/community/mutual-aid">
                  <Button className="bg-accent text-accent-foreground hover:bg-accent/90 gap-2">
                    Support Mutual Aid <Heart className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/40 py-8 bg-background">
        <div className="container flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <p>© 2025 VisionSt48. Building Tomorrow in the Now.</p>
          <div className="flex gap-6">
            <Link href="/community/resources" className="hover:text-foreground transition-colors">Resources</Link>
            <Link href="/community/mutual-aid" className="hover:text-foreground transition-colors">Mutual Aid</Link>
            <Link href="/community/emergency" className="hover:text-foreground transition-colors">Emergency</Link>
            <Link href="/contact" className="hover:text-foreground transition-colors">Contact</Link>
          </div>
        </div>
      </footer>

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </div>
  );
}
