import SiteHeader from "@/components/SiteHeader";
import { useState, useMemo } from "react";
import { Link, useSearch } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import CartDrawer from "@/components/CartDrawer";
import { useCart } from "@/contexts/CartContext";
import { ArrowLeft,
  ArrowRight,
  ExternalLink,
  Search,
  Star,
  X } from "lucide-react";
import {
  resources,
  categoryConfig,
  getResourceCount,
  type ResourceCategory,
} from "@/data/resourcesData";

export default function CommunityResources() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { totalItems } = useCart();

  // Read initial category from URL query param
  const searchString = useSearch();
  const urlParams = new URLSearchParams(searchString);
  const initialCategory = (urlParams.get("category") as ResourceCategory) || "all";
  const [activeCategory, setActiveCategory] = useState<ResourceCategory>(initialCategory);

  const categories = Object.keys(categoryConfig) as ResourceCategory[];

  const filteredResources = useMemo(() => {
    let result = activeCategory === "all"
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

  const featuredResources = useMemo(
    () => filteredResources.filter((r) => r.featured),
    [filteredResources]
  );

  const regularResources = useMemo(
    () => filteredResources.filter((r) => !r.featured),
    [filteredResources]
  );

  const activeCategoryInfo = categoryConfig[activeCategory];

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <SiteHeader onCartOpen={() => setIsCartOpen(true)} />

      <main className="flex-1">
        {/* Page Header */}
        <section className="border-b border-border/40 py-12 bg-muted/10">
          <div className="container">
            <Link href="/community" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6">
              <ArrowLeft className="h-4 w-4" />
              Back to Community Hub
            </Link>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <Badge variant="outline" className="border-accent/40 text-accent text-xs tracking-widest uppercase mb-3">
                  Resource Library
                </Badge>
                <h1 className="font-serif text-4xl md:text-5xl font-bold tracking-tight mb-3">
                  Community Resources
                </h1>
                <p className="text-muted-foreground max-w-xl">
                  {activeCategoryInfo.description}
                </p>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground shrink-0">
                <span className="font-bold text-foreground text-2xl">{filteredResources.length}</span>
                <span>resources found</span>
              </div>
            </div>
          </div>
        </section>

        {/* Search + Category Filter */}
        <section className="sticky top-20 z-40 bg-background/95 backdrop-blur-md border-b border-border/40 py-4">
          <div className="container">
            {/* Search Bar */}
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search resources by name, description, or tag..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-10 bg-muted/30 border-border/40 focus:border-accent/60"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Category Pills */}
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {categories.map((cat) => {
                const config = categoryConfig[cat];
                const count = getResourceCount(cat);
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all border ${
                      isActive
                        ? "bg-accent text-accent-foreground border-accent"
                        : "bg-muted/30 text-muted-foreground border-border/40 hover:border-border hover:text-foreground"
                    }`}
                  >
                    {config.icon}
                    {config.label}
                    <span className={`ml-0.5 ${isActive ? "opacity-80" : "opacity-50"}`}>
                      ({count})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <div className="container py-10">
          {filteredResources.length === 0 ? (
            <div className="text-center py-24">
              <Search className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="font-serif text-xl font-bold mb-2">No resources found</h3>
              <p className="text-muted-foreground mb-6">
                Try a different search term or browse a different category.
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery("");
                  setActiveCategory("all");
                }}
              >
                Clear Filters
              </Button>
            </div>
          ) : (
            <>
              {/* Featured Resources */}
              {featuredResources.length > 0 && !searchQuery && (
                <div className="mb-10">
                  <div className="flex items-center gap-2 mb-5">
                    <Star className="h-4 w-4 text-accent fill-accent" />
                    <h2 className="text-sm font-medium uppercase tracking-widest text-muted-foreground">
                      Featured
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {featuredResources.map((resource) => (
                      <div
                        key={resource.title}
                        className="group relative rounded-xl border border-accent/20 bg-accent/5 p-5 hover:border-accent/40 transition-all"
                      >
                        <div className="flex items-start gap-3">
                          <div className="p-2 rounded-lg bg-accent/10 text-accent shrink-0">
                            {resource.icon}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2 mb-1">
                              <h3 className="font-semibold text-sm leading-tight">{resource.title}</h3>
                              <Badge className="bg-accent/20 text-accent border-0 text-[10px] shrink-0">
                                Featured
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground leading-relaxed mb-3">
                              {resource.description}
                            </p>
                            <div className="flex items-center justify-between">
                              <div className="flex flex-wrap gap-1">
                                {resource.tags.slice(0, 2).map((tag) => (
                                  <span
                                    key={tag}
                                    className="text-[10px] px-2 py-0.5 rounded-full bg-muted/50 text-muted-foreground"
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                              {resource.link && (
                                <a
                                  href={resource.link}
                                  target={resource.link.startsWith("http") ? "_blank" : undefined}
                                  rel={resource.link.startsWith("http") ? "noopener noreferrer" : undefined}
                                  className="flex items-center gap-1 text-xs text-accent hover:underline shrink-0"
                                >
                                  {resource.linkLabel}
                                  <ExternalLink className="h-3 w-3" />
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* All Resources Grid */}
              {regularResources.length > 0 && (
                <div>
                  {featuredResources.length > 0 && !searchQuery && (
                    <h2 className="text-sm font-medium uppercase tracking-widest text-muted-foreground mb-5">
                      All Resources
                    </h2>
                  )}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {regularResources.map((resource) => (
                      <div
                        key={resource.title}
                        className="group rounded-xl border border-border/40 bg-card p-5 hover:border-border/80 hover:shadow-sm transition-all"
                      >
                        <div className="flex items-start gap-3 mb-3">
                          <div className="p-2 rounded-lg bg-muted/50 text-muted-foreground group-hover:text-foreground shrink-0 transition-colors">
                            {resource.icon}
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-semibold text-sm leading-tight mb-0.5">
                              {resource.title}
                            </h3>
                            <Badge
                              variant="outline"
                              className="text-[10px] border-border/40 text-muted-foreground capitalize"
                            >
                              {categoryConfig[resource.category]?.label || resource.category}
                            </Badge>
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed mb-4">
                          {resource.description}
                        </p>
                        <div className="flex items-center justify-between">
                          <div className="flex flex-wrap gap-1">
                            {resource.tags.slice(0, 2).map((tag) => (
                              <span
                                key={tag}
                                className="text-[10px] px-2 py-0.5 rounded-full bg-muted/50 text-muted-foreground"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                          {resource.link ? (
                            <a
                              href={resource.link}
                              target={resource.link.startsWith("http") ? "_blank" : undefined}
                              rel={resource.link.startsWith("http") ? "noopener noreferrer" : undefined}
                              className="flex items-center gap-1 text-xs font-medium text-accent hover:underline shrink-0 group-hover:gap-1.5 transition-all"
                            >
                              {resource.linkLabel || "Visit"}
                              <ArrowRight className="h-3 w-3" />
                            </a>
                          ) : (
                            <span className="text-xs text-muted-foreground/50 italic">
                              Internal resource
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Search results show all together */}
              {searchQuery && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredResources.map((resource) => (
                    <div
                      key={resource.title}
                      className={`group rounded-xl border p-5 hover:shadow-sm transition-all ${
                        resource.featured
                          ? "border-accent/20 bg-accent/5 hover:border-accent/40"
                          : "border-border/40 bg-card hover:border-border/80"
                      }`}
                    >
                      <div className="flex items-start gap-3 mb-3">
                        <div className={`p-2 rounded-lg shrink-0 transition-colors ${
                          resource.featured
                            ? "bg-accent/10 text-accent"
                            : "bg-muted/50 text-muted-foreground group-hover:text-foreground"
                        }`}>
                          {resource.icon}
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-semibold text-sm leading-tight mb-0.5">
                            {resource.title}
                          </h3>
                          <Badge
                            variant="outline"
                            className="text-[10px] border-border/40 text-muted-foreground capitalize"
                          >
                            {categoryConfig[resource.category]?.label || resource.category}
                          </Badge>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed mb-4">
                        {resource.description}
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex flex-wrap gap-1">
                          {resource.tags.slice(0, 2).map((tag) => (
                            <span
                              key={tag}
                              className="text-[10px] px-2 py-0.5 rounded-full bg-muted/50 text-muted-foreground"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                        {resource.link ? (
                          <a
                            href={resource.link}
                            target={resource.link.startsWith("http") ? "_blank" : undefined}
                            rel={resource.link.startsWith("http") ? "noopener noreferrer" : undefined}
                            className="flex items-center gap-1 text-xs font-medium text-accent hover:underline shrink-0"
                          >
                            {resource.linkLabel || "Visit"}
                            <ArrowRight className="h-3 w-3" />
                          </a>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* CTA */}
        <section className="border-t border-border/40 bg-muted/10 py-16">
          <div className="container text-center">
            <h3 className="font-serif text-2xl font-bold mb-3">
              Know a resource we should add?
            </h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              The Creative Council reviews community submissions monthly. All resources are vetted before being added to the library.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button asChild variant="outline">
                <Link href="/community">← Back to Hub</Link>
              </Button>
              <Button asChild>
                <Link href="/contact">
                  Submit a Resource <ArrowRight className="h-4 w-4 ml-1" />
                </Link>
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
