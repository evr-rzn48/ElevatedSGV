import SiteHeader from "@/components/SiteHeader";
import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import CartDrawer from "@/components/CartDrawer";
import { useCart } from "@/contexts/CartContext";
import { ArrowLeft,
  ArrowRight,
  ExternalLink,
  Heart,
  Users,
  X,
  Zap } from "lucide-react";

const mutualAidOrgs = [
  {
    name: "SGV Mutual Aid Network",
    description:
      "Community-organized mutual aid serving the San Gabriel Valley. Connects neighbors with food, supplies, transportation, and emotional support. Building resilience from the ground up.",
    link: "https://www.instagram.com/sgvmutualaid/",
    linkLabel: "Follow on Instagram",
    tags: ["SGV", "local", "food", "supplies"],
    featured: true,
  },
  {
    name: "VisionSt48 Mutual Aid Fund",
    description:
      "A percentage of all VisionSt48 proceeds supports community mutual aid. Funds go directly to disaster recovery, food security, and educational access in the SGV. Support directly on Ko-fi.",
    link: "https://ko-fi.com/48axiom",
    linkLabel: "Support on Ko-fi",
    tags: ["fund", "direct-support", "SGV"],
    featured: true,
  },
  {
    name: "Food Not Bombs — SGV",
    description:
      "An international movement that recovers food that would otherwise be discarded and shares free vegetarian meals with anyone who is hungry. Find or start a chapter in your area.",
    link: "https://foodnotbombs.net/new_site/",
    linkLabel: "Find a Chapter",
    tags: ["food", "anti-hunger", "free-meals"],
  },
  {
    name: "Mutual Aid Disaster Relief",
    description:
      "A grassroots disaster relief network operating on principles of solidarity, not charity. Connects communities affected by disasters with resources and support from other communities.",
    link: "https://mutualaiddisasterrelief.org/",
    linkLabel: "Get Involved",
    tags: ["disaster-relief", "solidarity", "grassroots"],
  },
  {
    name: "Buy Nothing Project",
    description:
      "Hyperlocal gift economies where neighbors give and receive freely. Join your local Buy Nothing group to share items, skills, and time without money changing hands.",
    link: "https://buynothingproject.org/",
    linkLabel: "Find Your Group",
    tags: ["gifting", "local", "zero-waste"],
  },
  {
    name: "Mutual Aid Hub",
    description:
      "Find mutual aid networks and community self-support projects near you. Search by location to connect with neighbors offering and requesting help.",
    link: "https://www.mutualaidhub.org/",
    linkLabel: "Find Networks",
    tags: ["directory", "local", "support"],
  },
  {
    name: "SELC — Sustainable Economies Law Center",
    description:
      "Legal resources for cooperative businesses, community land trusts, and alternative economic models. Free guides on starting worker cooperatives and community-owned enterprises.",
    link: "https://www.theselc.org/",
    linkLabel: "Access Resources",
    tags: ["legal", "cooperative", "economy"],
  },
];

const principles = [
  {
    title: "Solidarity, Not Charity",
    description:
      "Mutual aid is not charity — it is a horizontal exchange between equals. We give because we recognize our interdependence, not because we pity those with less.",
    icon: <Users className="h-6 w-6" />,
  },
  {
    title: "Gift Economy",
    description:
      "A gift economy operates on abundance rather than scarcity. When we give freely, we build trust, reduce waste, and create conditions for everyone to thrive.",
    icon: <Heart className="h-6 w-6" />,
  },
  {
    title: "Community Resilience",
    description:
      "Resilience is not individual preparedness — it is the strength of our relationships. The more we know and support our neighbors, the more we can weather any storm.",
    icon: <Zap className="h-6 w-6" />,
  },
];

export default function CommunityMutualAid() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { totalItems } = useCart();

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <SiteHeader onCartOpen={() => setIsCartOpen(true)} />

      <main className="flex-1">
        {/* Page Header */}
        <section className="border-b border-border/40 py-12 bg-rose-950/10">
          <div className="container">
            <Link href="/community" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6">
              <ArrowLeft className="h-4 w-4" />
              Back to Community Hub
            </Link>
            <Badge variant="outline" className="border-rose-500/40 text-rose-400 text-xs tracking-widest uppercase mb-4">
              Mutual Aid
            </Badge>
            <h1 className="font-serif text-4xl md:text-5xl font-bold tracking-tight mb-4">
              Mutual Aid Network
            </h1>
            <p className="text-muted-foreground max-w-2xl text-lg leading-relaxed">
              Solidarity in action. Connect with mutual aid networks in the San Gabriel Valley and
              beyond — because community resilience is built through relationships, not institutions.
            </p>
          </div>
        </section>

        {/* Principles */}
        <section className="py-16 border-b border-border/40">
          <div className="container">
            <h2 className="font-serif text-2xl font-bold mb-8">Core Principles</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {principles.map((p) => (
                <div key={p.title} className="rounded-xl border border-border/40 p-6 bg-card">
                  <div className="text-rose-400 mb-4">{p.icon}</div>
                  <h3 className="font-semibold mb-2">{p.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{p.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Orgs */}
        <section className="py-16 border-b border-border/40">
          <div className="container">
            <h2 className="font-serif text-2xl font-bold mb-2" style={{ display: "none" }}>Featured Networks</h2>
            <p className="text-muted-foreground mb-8" style={{ display: "none" }}>
              Start here — these organizations are most directly connected to the VisionSt48 community.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-12" style={{ display: "none" }}>
              {mutualAidOrgs.filter((o) => o.featured).map((org) => (
                <div
                  key={org.name}
                  className="rounded-xl border border-rose-500/20 bg-rose-950/10 p-6"
                >
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-semibold text-lg">{org.name}</h3>
                    <Badge className="bg-rose-500/20 text-rose-400 border-0 text-[10px]">Featured</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                    {org.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex flex-wrap gap-1">
                      {org.tags.map((tag) => (
                        <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full bg-muted/50 text-muted-foreground">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <a
                      href={org.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-sm font-medium text-rose-400 hover:underline shrink-0"
                    >
                      {org.linkLabel}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>

            <h2 className="font-serif text-2xl font-bold mb-2" style={{ display: "none" }}>More Networks</h2>
            <p className="text-muted-foreground mb-8">
              Additional mutual aid organizations and gift economy resources.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {mutualAidOrgs.filter((o) => !o.featured).map((org) => (
                <div
                  key={org.name}
                  className="rounded-xl border border-border/40 bg-card p-5 hover:border-border/80 transition-all"
                >
                  <h3 className="font-semibold text-sm mb-2">{org.name}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed mb-4">
                    {org.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex flex-wrap gap-1">
                      {org.tags.slice(0, 2).map((tag) => (
                        <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full bg-muted/50 text-muted-foreground">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <a
                      href={org.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-xs font-medium text-accent hover:underline shrink-0"
                    >
                      {org.linkLabel}
                      <ArrowRight className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Shop CTA */}
        <section className="py-16 bg-muted/10">
          <div className="container">
            <div className="max-w-2xl mx-auto text-center">
              <Heart className="h-8 w-8 text-rose-400 mx-auto mb-4" />
              <h3 className="font-serif text-2xl font-bold mb-3">
                Every Purchase Contributes
              </h3>
              <p className="text-muted-foreground mb-8 leading-relaxed">
                A percentage of every VisionSt48 sale goes directly to the mutual aid fund.
                When you shop with us, you're not just buying apparel — you're investing in
                community resilience in the San Gabriel Valley.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Button asChild size="lg">
                  <Link href="/shop">
                    Shop & Give Back <ArrowRight className="h-4 w-4 ml-1" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <a href="https://ko-fi.com/48axiom" target="_blank" rel="noopener noreferrer">
                    Support Directly on Ko-fi
                    <ExternalLink className="h-4 w-4 ml-1" />
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/40 py-8">
        <div className="container flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">
            © 2025 VisionSt48. Building Tomorrow in the Now.
          </p>
          <div className="flex items-center gap-6 text-xs text-muted-foreground">
            <Link href="/shop" className="hover:text-foreground transition-colors">Shop</Link>
            <Link href="/community" className="hover:text-foreground transition-colors">Community</Link>
            <Link href="/resources" className="hover:text-foreground transition-colors">Resources</Link>
          </div>
        </div>
      </footer>

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </div>
  );
}
