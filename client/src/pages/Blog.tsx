import SiteHeader from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, ArrowRight, Calendar, Clock, Star, User } from "lucide-react";
import { useState, useMemo } from "react";
import { Link } from "wouter";

export default function Blog() {
  const { data: posts, isLoading } = trpc.webflow.blogPosts.useQuery();
  const [activeCategory, setActiveCategory] = useState("all");

  const categories = useMemo(() => {
    if (!posts) return ["all"];
    const cats = new Set(posts.map(p => p.category));
    return ["all", ...Array.from(cats)];
  }, [posts]);

  const filteredPosts = useMemo(() => {
    if (!posts) return [];
    if (activeCategory === "all") return posts;
    return posts.filter(p => p.category === activeCategory);
  }, [posts, activeCategory]);

  const featuredPosts = useMemo(() => {
    return posts?.filter(p => p.featured) || [];
  }, [posts]);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="py-20 bg-secondary">
          <div className="container max-w-4xl text-center">
            <span className="text-accent font-bold tracking-widest uppercase text-sm mb-4 block">The Blog</span>
            <h2 className="font-serif text-5xl md:text-6xl font-bold mb-6">Insights & Reflections</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Explore articles on mindfulness practices, creative design, community resilience, and the journey of conscious living.
            </p>
            <div className="mt-4 flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1 bg-accent/10 text-accent px-3 py-1 rounded-full text-xs font-medium">
                Powered by Webflow CMS
              </span>
            </div>
          </div>
        </section>

        {/* Featured Posts */}
        {featuredPosts.length > 0 && (
          <section className="py-16 border-b border-border">
            <div className="container">
              <div className="flex items-center gap-2 mb-8">
                <Star className="h-5 w-5 text-accent" />
                <h3 className="font-serif text-2xl font-bold">Featured</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {featuredPosts.map((post) => (
                  <Link
                    key={post.id}
                    href={`/blog/${post.slug}`}
                    className="group block"
                  >
                    <div className="bg-secondary rounded-lg p-8 h-full hover:bg-secondary/80 transition-colors border border-border/40">
                      <div className="flex items-center gap-3 text-xs font-bold tracking-widest uppercase mb-4">
                        <span className="text-accent">{post.category}</span>
                        <span className="text-muted-foreground">•</span>
                        <span className="text-muted-foreground flex items-center gap-1">
                          <User className="h-3 w-3" />
                          {post.author}
                        </span>
                      </div>
                      <h4 className="font-serif text-2xl md:text-3xl font-bold mb-4 group-hover:text-accent transition-colors leading-tight">
                        {post.name}
                      </h4>
                      <p className="text-muted-foreground leading-relaxed mb-6">
                        {post.postSummary}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(post.createdOn).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })}
                        </span>
                        <span className="text-sm font-medium text-accent flex items-center gap-1 group-hover:gap-2 transition-all">
                          Read More <ArrowRight className="h-4 w-4" />
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Category Tabs */}
        <section className="py-8 border-b border-border">
          <div className="container">
            <div className="flex flex-wrap gap-4">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`text-sm font-medium tracking-widest uppercase py-2 px-4 border-b-2 transition-all ${
                    activeCategory === cat
                      ? "border-accent text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* All Posts */}
        <section className="py-16">
          <div className="container">
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="bg-muted h-48 rounded-lg mb-4" />
                    <div className="bg-muted h-4 w-24 rounded mb-3" />
                    <div className="bg-muted h-6 w-3/4 rounded mb-3" />
                    <div className="bg-muted h-4 w-full rounded" />
                  </div>
                ))}
              </div>
            ) : filteredPosts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {filteredPosts.map((post) => (
                  <Link
                    key={post.id}
                    href={`/blog/${post.slug}`}
                    className="group block"
                  >
                    <div className="aspect-[16/10] bg-secondary mb-6 overflow-hidden rounded-lg border border-border/40">
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground group-hover:bg-accent/10 transition-colors">
                        <div className="text-center">
                          <span className="uppercase tracking-widest text-xs block mb-2">{post.category}</span>
                          <Clock className="h-6 w-6 mx-auto opacity-40" />
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-xs font-bold tracking-widest uppercase mb-3">
                      <span className="text-accent">{post.category}</span>
                      <span className="text-muted-foreground">•</span>
                      <span className="text-muted-foreground">{post.author}</span>
                    </div>
                    <h4 className="font-serif text-xl font-bold mb-3 group-hover:text-accent transition-colors leading-tight">
                      {post.name}
                    </h4>
                    <p className="text-muted-foreground text-sm leading-relaxed line-clamp-3">
                      {post.postSummary}
                    </p>
                    <span className="text-xs text-muted-foreground mt-3 block">
                      {new Date(post.createdOn).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 text-muted-foreground">
                <p className="text-lg">No posts found in this category.</p>
              </div>
            )}
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 bg-primary text-primary-foreground">
          <div className="container max-w-3xl text-center">
            <h3 className="font-serif text-3xl font-bold mb-4">Start Your 84-Day Journey</h3>
            <p className="text-lg opacity-90 mb-8">
              Begin your mindfulness practice with daily prompts for physical, emotional, and creative wellness.
            </p>
            <Link href="/resources">
              <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-none px-8 h-12">
                EXPLORE RESOURCES
              </Button>
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-foreground text-background py-8">
        <div className="container text-center text-sm text-white/50">
          <p>© 2026 VisionSt48. All rights reserved. Let's Build.</p>
        </div>
      </footer>
    </div>
  );
}
