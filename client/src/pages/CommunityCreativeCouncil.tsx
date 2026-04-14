import SiteHeader from "@/components/SiteHeader";
import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import CartDrawer from "@/components/CartDrawer";
import { useCart } from "@/contexts/CartContext";
import { ArrowLeft,
  ArrowRight,
  BookOpen,
  ExternalLink,
  Music,
  Palette,
  PenLine,
  Sparkles,
  X } from "lucide-react";

const principles = [
  {
    word: "Elevate",
    tagline: "Rise to your highest expression",
    description:
      "Elevate is the upward movement — the commitment to becoming more than you were yesterday. In creative practice, it means pursuing mastery not for status but for the expansion of what is possible. In community, it means lifting others as you rise.",
    icon: <Sparkles className="h-6 w-6" />,
    color: "from-amber-900/30 to-amber-800/10",
    accent: "text-amber-400",
    border: "border-amber-800/30",
  },
  {
    word: "Integrate",
    tagline: "Weave all parts into wholeness",
    description:
      "Integrate is the work of synthesis — bringing together the fragmented parts of self, community, and practice into coherent wholes. It is the refusal to compartmentalize: your art, your activism, your relationships, and your inner life are one continuous practice.",
    icon: <PenLine className="h-6 w-6" />,
    color: "from-blue-900/30 to-blue-800/10",
    accent: "text-blue-400",
    border: "border-blue-800/30",
  },
  {
    word: "Radiate",
    tagline: "Share your light without losing it",
    description:
      "Radiate is the outward expression — the courage to share your work, your perspective, and your presence with the world. It is the understanding that your creativity is not just for you. What you make, when made with intention, becomes a gift to the collective.",
    icon: <Music className="h-6 w-6" />,
    color: "from-rose-900/30 to-rose-800/10",
    accent: "text-rose-400",
    border: "border-rose-800/30",
  },
  {
    word: "Cultivate",
    tagline: "Tend to what you want to grow",
    description:
      "Cultivate is the patient, daily work of tending — to relationships, to craft, to community, to the land. It is the understanding that nothing of lasting value is built overnight. The garden metaphor is not incidental: cultivation requires presence, patience, and care.",
    icon: <BookOpen className="h-6 w-6" />,
    color: "from-emerald-900/30 to-emerald-800/10",
    accent: "text-emerald-400",
    border: "border-emerald-800/30",
  },
];

const readingList = [
  {
    title: "The Creative Act: A Way of Being",
    author: "Rick Rubin",
    description:
      "A meditation on creativity as a spiritual practice. Rubin argues that creativity is not a talent but a way of being — available to everyone who pays attention.",
    link: "https://www.penguinrandomhouse.com/books/717356/the-creative-act-by-rick-rubin/",
    category: "Core Text",
  },
  {
    title: "The Artist's Way",
    author: "Julia Cameron",
    description:
      "A 12-week program for recovering and discovering your creative self. The morning pages practice alone has changed countless lives.",
    link: "https://juliacameronlive.com/the-artists-way/",
    category: "Core Text",
  },
  {
    title: "Emergent Strategy",
    author: "adrienne maree brown",
    description:
      "How small actions and patterns can create large-scale change. Essential reading for anyone building community with intention.",
    link: "https://www.akpress.org/emergentstrategy.html",
    category: "Community",
  },
  {
    title: "Nonviolent Communication",
    author: "Marshall Rosenberg",
    description:
      "A language of compassion for navigating conflict, building connection, and communicating needs without violence — in relationships and in creative collaboration.",
    link: "https://www.nonviolentcommunication.com/",
    category: "Practice",
  },
  {
    title: "The Body Keeps the Score",
    author: "Bessel van der Kolk",
    description:
      "How trauma lives in the body and how creative practices — art, music, movement — are essential tools for healing.",
    link: "https://www.besselvanderkolk.com/resources/the-body-keeps-the-score",
    category: "Healing",
  },
  {
    title: "Parable of the Sower",
    author: "Octavia Butler",
    description:
      "A visionary novel about community building in collapse. Butler's Earthseed philosophy — 'God is Change' — is a framework for adaptive resilience.",
    link: "https://www.octaviabutler.com/",
    category: "Vision",
  },
];

const creativeTools = [
  {
    name: "Are.na",
    description: "A platform for collecting and connecting ideas. Used by artists, researchers, and designers to build visual research boards and collaborative collections.",
    link: "https://www.are.na/",
    icon: <Palette className="h-4 w-4" />,
  },
  {
    name: "Bandcamp",
    description: "The best platform for independent musicians. Direct artist support, fair revenue sharing, and a community of listeners who care about music.",
    link: "https://bandcamp.com/",
    icon: <Music className="h-4 w-4" />,
  },
  {
    name: "Krita",
    description: "A professional, free, and open-source digital painting application. Used by illustrators, concept artists, and matte painters worldwide.",
    link: "https://krita.org/",
    icon: <Palette className="h-4 w-4" />,
  },
  {
    name: "MuseScore",
    description: "Free and open-source music notation software. Compose, arrange, and share sheet music with a global community of musicians.",
    link: "https://musescore.org/",
    icon: <Music className="h-4 w-4" />,
  },
  {
    name: "Obsidian",
    description: "A powerful knowledge base that works on local Markdown files. Build a personal knowledge graph for your creative research and ideas.",
    link: "https://obsidian.md/",
    icon: <PenLine className="h-4 w-4" />,
  },
  {
    name: "Vocal.media",
    description: "A platform for writers to publish and earn from their work. Supports long-form essays, fiction, poetry, and community storytelling.",
    link: "https://vocal.media/",
    icon: <PenLine className="h-4 w-4" />,
  },
];

export default function CommunityCreativeCouncil() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { totalItems } = useCart();

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <SiteHeader onCartOpen={() => setIsCartOpen(true)} />

      <main className="flex-1">
        {/* Page Header */}
        <section className="border-b border-border/40 py-12 bg-violet-950/10">
          <div className="container">
            <Link href="/community" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6">
              <ArrowLeft className="h-4 w-4" />
              Back to Community Hub
            </Link>
            <Badge variant="outline" className="border-violet-500/40 text-violet-400 text-xs tracking-widest uppercase mb-4">
              Creative Council
            </Badge>
            <h1 className="font-serif text-4xl md:text-5xl font-bold tracking-tight mb-4">
              The Creative Council
            </h1>
            <p className="text-muted-foreground max-w-2xl text-lg leading-relaxed">
              The CC is our creative philosophy in practice — a framework for intentional living
              through art, music, writing, and community. Built on four principles: Elevate,
              Integrate, Radiate, Cultivate.
            </p>
          </div>
        </section>

        {/* Four Principles */}
        <section className="py-16 border-b border-border/40">
          <div className="container">
            <h2 className="font-serif text-2xl font-bold mb-2">The Four Principles</h2>
            <p className="text-muted-foreground mb-8 max-w-xl">
              These are not steps in a sequence — they are simultaneous orientations. You can
              Elevate and Cultivate in the same moment. You can Integrate and Radiate in the same
              breath.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {principles.map((p) => (
                <div
                  key={p.word}
                  className={`rounded-xl border ${p.border} bg-gradient-to-br ${p.color} p-6`}
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`p-2 rounded-lg bg-background/10 ${p.accent}`}>
                      {p.icon}
                    </div>
                    <div>
                      <h3 className={`font-serif text-2xl font-bold ${p.accent}`}>{p.word}</h3>
                      <p className="text-xs text-muted-foreground italic">{p.tagline}</p>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">{p.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* AlignFlow 84-Day Journey */}
        <section className="py-16 border-b border-border/40 bg-muted/10" style={{ display: "none" }}>
          <div className="container">
            <div className="max-w-3xl">
              <Badge variant="outline" className="border-accent/40 text-accent text-xs tracking-widest uppercase mb-4">
                AlignFlow
              </Badge>
              <h2 className="font-serif text-3xl font-bold mb-4">
                The 84-Day AlignFlow Journey
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                AlignFlow is a structured 84-day practice framework organized around the four CC
                principles. Each 21-day phase focuses on one principle, with daily prompts for
                journaling, movement, creative practice, and community engagement.
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                {[
                  { days: "Days 1–21", phase: "Elevate", color: "text-amber-400" },
                  { days: "Days 22–42", phase: "Integrate", color: "text-blue-400" },
                  { days: "Days 43–63", phase: "Radiate", color: "text-rose-400" },
                  { days: "Days 64–84", phase: "Cultivate", color: "text-emerald-400" },
                ].map((phase) => (
                  <div key={phase.phase} className="rounded-lg border border-border/40 bg-card p-4 text-center">
                    <p className="text-xs text-muted-foreground mb-1">{phase.days}</p>
                    <p className={`font-serif font-bold ${phase.color}`}>{phase.phase}</p>
                  </div>
                ))}
              </div>
              <Button asChild>
                <Link href="/resources">
                  Explore the Full Journey <ArrowRight className="h-4 w-4 ml-1" />
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Reading List */}
        <section className="py-16 border-b border-border/40">
          <div className="container">
            <h2 className="font-serif text-2xl font-bold mb-2">CC Reading List</h2>
            <p className="text-muted-foreground mb-8 max-w-xl">
              Six books that have shaped the Creative Council's philosophy. Start anywhere.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {readingList.map((book) => (
                <div key={book.title} className="rounded-xl border border-border/40 bg-card p-5 hover:border-border/80 transition-all group">
                  <div className="flex items-start justify-between mb-2">
                    <Badge variant="outline" className="text-[10px] border-border/40 text-muted-foreground">
                      {book.category}
                    </Badge>
                    <BookOpen className="h-4 w-4 text-muted-foreground/40" />
                  </div>
                  <h3 className="font-semibold text-sm mb-0.5">{book.title}</h3>
                  <p className="text-xs text-muted-foreground mb-3">by {book.author}</p>
                  <p className="text-xs text-muted-foreground leading-relaxed mb-4">{book.description}</p>
                  <a
                    href={book.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                  >
                    Find this book <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Creative Tools */}
        <section className="py-16 border-b border-border/40 bg-muted/10">
          <div className="container">
            <h2 className="font-serif text-2xl font-bold mb-2">Creative Tools</h2>
            <p className="text-muted-foreground mb-8 max-w-xl">
              Open-source and independent platforms for making, sharing, and connecting.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {creativeTools.map((tool) => (
                <div key={tool.name} className="rounded-xl border border-border/40 bg-card p-5 hover:border-border/80 transition-all group">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="p-1.5 rounded-md bg-muted/50 text-muted-foreground">
                      {tool.icon}
                    </div>
                    <h3 className="font-semibold text-sm">{tool.name}</h3>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed mb-4">{tool.description}</p>
                  <a
                    href={tool.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                  >
                    Explore <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              ))}
            </div>
            <div className="mt-8 text-center">
              <Button asChild variant="outline">
                <Link href="/community/resources?category=creative-practice">
                  View All Creative Resources <ArrowRight className="h-4 w-4 ml-1" />
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16">
          <div className="container text-center">
            <p className="text-muted-foreground mb-8 max-w-md mx-auto">
              VisionSt48: Keep Your Head to the Sky.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button asChild size="lg">
                <Link href="/shop">
                  Shop the Collection <ArrowRight className="h-4 w-4 ml-1" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/community">← Back to Hub</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/40 py-8">
        <div className="container flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">
            © 2025 VisionSt48. Building Tomorrow, Now.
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
