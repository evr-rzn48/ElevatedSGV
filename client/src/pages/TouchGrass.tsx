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
  Leaf,
  Microscope,
  Sprout,
  X } from "lucide-react";

const practices = [
  {
    day: "Daily",
    title: "Mindful Walk",
    description:
      "Walk your neighborhood for 20 minutes with your phone in your pocket. Notice what is growing, what is broken, what is new. Name three things you've never noticed before.",
    icon: <Leaf className="h-5 w-5" />,
  },
  {
    day: "Weekly",
    title: "iNaturalist Log",
    description:
      "Open iNaturalist and log one observation — a plant, insect, bird, or fungus. Let the AI identify it. Add your location. You're now contributing to global biodiversity research.",
    icon: <Microscope className="h-5 w-5" />,
  },
  {
    day: "Monthly",
    title: "Land History Research",
    description:
      "Research the history of one block in your neighborhood. Who lived here before? What was this land used for? What ecological communities existed here? Share what you find.",
    icon: <Sprout className="h-5 w-5" />,
  },
];

const citizenScienceTools = [
  {
    name: "iNaturalist",
    description: "Record observations of plants, animals, and fungi. AI-powered identification contributes to global biodiversity research.",
    link: "https://www.inaturalist.org/",
    linkLabel: "Start Observing",
  },
  {
    name: "CalEnviroScreen",
    description: "California's environmental justice screening tool. See which communities bear the greatest pollution burden — including SGV neighborhoods.",
    link: "https://oehha.ca.gov/calenviroscreen",
    linkLabel: "View Screenings",
  },
  {
    name: "AirNow — Air Quality Index",
    description: "Real-time air quality data for the SGV. Check AQI before outdoor activities, especially during wildfire season.",
    link: "https://www.airnow.gov/",
    linkLabel: "Check AQI",
  },
  {
    name: "eBird — Cornell Lab",
    description: "Log bird sightings and contribute to one of the largest biodiversity databases in the world. Find SGV hotspots.",
    link: "https://ebird.org/",
    linkLabel: "Log Sightings",
  },
  {
    name: "OpenFarm",
    description: "A free and open database for growing food. Find growing guides for crops suited to the SGV climate zone.",
    link: "https://openfarm.cc/",
    linkLabel: "Explore Crops",
  },
  {
    name: "CoCoRaHS",
    description: "Measure and report daily precipitation from your backyard. Your data is used by the National Weather Service.",
    link: "https://www.cocorahs.org/",
    linkLabel: "Join Network",
  },
];

export default function TouchGrass() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { totalItems } = useCart();

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <SiteHeader onCartOpen={() => setIsCartOpen(true)} />

      <main className="flex-1">
        {/* Page Header */}
        <section className="border-b border-border/40 py-12 bg-emerald-950/10">
          <div className="container">
            <Link href="/community" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6">
              <ArrowLeft className="h-4 w-4" />
              Back to Community Hub
            </Link>
            <Badge variant="outline" className="border-emerald-500/40 text-emerald-400 text-xs tracking-widest uppercase mb-4">
              Touch Grass Initiative
            </Badge>
            <h1 className="font-serif text-4xl md:text-5xl font-bold tracking-tight mb-4">
              Reconnect with the Land
            </h1>
            <p className="text-muted-foreground max-w-2xl text-lg leading-relaxed">
              Touching grass is not a joke — it is a political and spiritual act. In a world
              designed to keep us indoors, online, and alienated from the living world, going
              outside with intention is an act of resistance and healing.
            </p>
          </div>
        </section>

        {/* Philosophy */}
        <section className="py-16 border-b border-border/40">
          <div className="container">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="font-serif text-3xl font-bold mb-6">
                  Environmental Justice as Personal Practice
                </h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  The San Gabriel Valley is one of the most environmentally burdened regions in
                  California. Superfund sites, industrial pollution, and decades of environmental
                  racism have shaped the land we walk on. Knowing this history is the first step
                  toward changing it.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  The Touch Grass Initiative connects personal mindfulness practice to environmental
                  justice. When you walk your neighborhood with awareness — noticing the air quality,
                  the species that remain, the land use patterns — you are doing both inner and outer
                  work simultaneously.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  This is the AlignFlow principle of Cultivate made literal: tending to the soil of
                  your inner life while also tending to the soil beneath your feet.
                </p>
              </div>
              <div className="space-y-4">
                {[
                  { label: "SGV Superfund Sites", value: "Multiple active sites" },
                  { label: "Air Quality", value: "Among worst in CA" },
                  { label: "Tree Canopy Coverage", value: "Below LA average" },
                  { label: "iNaturalist SGV Observations", value: "Growing daily" },
                ].map((stat) => (
                  <div key={stat.label} className="flex items-center justify-between p-4 rounded-lg border border-border/40 bg-card">
                    <span className="text-sm text-muted-foreground">{stat.label}</span>
                    <span className="text-sm font-semibold text-emerald-400">{stat.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Practice Framework */}
        <section className="py-16 border-b border-border/40 bg-muted/10">
          <div className="container">
            <h2 className="font-serif text-2xl font-bold mb-2">The Practice</h2>
            <p className="text-muted-foreground mb-8 max-w-xl">
              Three simple practices at three different time scales. Start with the daily walk.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {practices.map((p) => (
                <div key={p.title} className="rounded-xl border border-emerald-800/30 bg-emerald-950/10 p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 rounded-lg bg-emerald-900/30 text-emerald-400">
                      {p.icon}
                    </div>
                    <div>
                      <p className="text-xs text-emerald-400 font-medium uppercase tracking-wide">{p.day}</p>
                      <h3 className="font-semibold">{p.title}</h3>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">{p.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Citizen Science Tools */}
        <section className="py-16 border-b border-border/40">
          <div className="container">
            <h2 className="font-serif text-2xl font-bold mb-2">Citizen Science Tools</h2>
            <p className="text-muted-foreground mb-8 max-w-xl">
              These platforms turn your outdoor observations into real scientific data. No credentials required.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {citizenScienceTools.map((tool) => (
                <div key={tool.name} className="rounded-xl border border-border/40 bg-card p-5 hover:border-border/80 transition-all group">
                  <h3 className="font-semibold text-sm mb-2">{tool.name}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed mb-4">{tool.description}</p>
                  <a
                    href={tool.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs font-medium text-emerald-400 hover:underline"
                  >
                    {tool.linkLabel}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              ))}
            </div>
            <div className="mt-8 text-center">
              <Button asChild variant="outline">
                <Link href="/community/resources?category=citizen-science">
                  View All Citizen Science Resources <ArrowRight className="h-4 w-4 ml-1" />
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* AlignFlow CTA */}
        <section className="py-16 bg-muted/10">
          <div className="container text-center">
            <Leaf className="h-8 w-8 text-emerald-400 mx-auto mb-4" />
            <h3 className="font-serif text-2xl font-bold mb-3">
              Connect to the 84-Day Journey
            </h3>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto">
              The Touch Grass practice is woven into the AlignFlow 84-Day Journey.
              Days 29–42 focus specifically on environmental reconnection and land stewardship.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button asChild>
                <Link href="/resources">
                  Start the AlignFlow Journey <ArrowRight className="h-4 w-4 ml-1" />
                </Link>
              </Button>
              <Button asChild variant="outline">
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
