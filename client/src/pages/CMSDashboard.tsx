import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import {
  Activity,
  ArrowLeft,
  BookOpen,
  Database,
  ExternalLink,
  Globe,
  Image,
  Link2,
  RefreshCw,
  Star,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";

export default function CMSDashboard() {
  const { data: stats, isLoading: statsLoading, refetch: refetchStats } = trpc.webflow.stats.useQuery();
  const { data: blogPosts, isLoading: blogLoading } = trpc.webflow.blogPosts.useQuery();
  const { data: portfolio, isLoading: portfolioLoading } = trpc.webflow.portfolioItems.useQuery();
  const { data: resources, isLoading: resourcesLoading } = trpc.webflow.resources.useQuery();
  const { data: featuredPosts } = trpc.webflow.featuredBlogPosts.useQuery();
  const { data: featuredResources } = trpc.webflow.featuredResources.useQuery();
  const { data: webhookLog } = trpc.webflow.webhookLog.useQuery({ limit: 10 });
  const syncMutation = trpc.webflow.syncCollection.useMutation();

  const isLoading = statsLoading || blogLoading || portfolioLoading || resourcesLoading;

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-sm font-medium hover:text-accent transition-colors">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
          <Link href="/">
            <h1 className="font-serif text-xl font-bold tracking-tighter">VISIONST48</h1>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => refetchStats()}
            className="hover:text-accent"
          >
            <RefreshCw className="h-4 w-4 mr-1" />
            Refresh
          </Button>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="py-12 bg-secondary border-b border-border">
          <div className="container">
            <div className="flex items-center gap-3 mb-4">
              <Database className="h-6 w-6 text-accent" />
              <span className="text-accent font-bold tracking-widest uppercase text-sm">Webflow CMS</span>
            </div>
            <h2 className="font-serif text-4xl md:text-5xl font-bold mb-4">Content Dashboard</h2>
            <p className="text-muted-foreground max-w-2xl">
              Live data from the VisionSt48 Webflow CMS. Content is managed through Webflow's visual editor 
              and served to the React app via tRPC API routes. This demonstrates the full Webflow connector integration.
            </p>
          </div>
        </section>

        {/* Stats Overview */}
        <section className="py-12 border-b border-border">
          <div className="container">
            <h3 className="font-serif text-2xl font-bold mb-8">CMS Overview</h3>
            {statsLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="bg-secondary rounded-lg p-6 animate-pulse">
                    <div className="bg-muted h-8 w-16 rounded mb-2" />
                    <div className="bg-muted h-4 w-24 rounded" />
                  </div>
                ))}
              </div>
            ) : stats ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="bg-secondary rounded-lg p-6 border border-border/40">
                  <p className="font-serif text-4xl font-bold text-accent">{stats.totalItems}</p>
                  <p className="text-sm text-muted-foreground mt-1">Total CMS Items</p>
                </div>
                <div className="bg-secondary rounded-lg p-6 border border-border/40">
                  <p className="font-serif text-4xl font-bold">{stats.collections.blogPosts.count}</p>
                  <p className="text-sm text-muted-foreground mt-1">Blog Posts</p>
                </div>
                <div className="bg-secondary rounded-lg p-6 border border-border/40">
                  <p className="font-serif text-4xl font-bold">{stats.collections.portfolio.count}</p>
                  <p className="text-sm text-muted-foreground mt-1">Portfolio Items</p>
                </div>
                <div className="bg-secondary rounded-lg p-6 border border-border/40">
                  <p className="font-serif text-4xl font-bold">{stats.collections.resources.count}</p>
                  <p className="text-sm text-muted-foreground mt-1">Resources</p>
                </div>
              </div>
            ) : null}

            {stats && (
              <div className="mt-6 flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Globe className="h-3 w-3" />
                  Site ID: {stats.siteId}
                </span>
                <span>•</span>
                <span>Cache: {stats.cacheStatus}</span>
                {stats.lastUpdated && (
                  <>
                    <span>•</span>
                    <span>Last synced: {new Date(stats.lastUpdated).toLocaleString()}</span>
                  </>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Blog Posts Collection */}
        <section className="py-12 border-b border-border">
          <div className="container">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <BookOpen className="h-5 w-5 text-accent" />
                <h3 className="font-serif text-2xl font-bold">Blog Posts</h3>
                <span className="text-xs bg-accent/10 text-accent px-2 py-1 rounded-full font-medium">
                  {blogPosts?.length || 0} items
                </span>
              </div>
              <Link href="/blog">
                <Button variant="outline" size="sm" className="rounded-none text-xs">
                  View Blog Page <ExternalLink className="h-3 w-3 ml-1" />
                </Button>
              </Link>
            </div>

            {blogLoading ? (
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="bg-secondary rounded-lg p-4 animate-pulse">
                    <div className="bg-muted h-5 w-3/4 rounded mb-2" />
                    <div className="bg-muted h-4 w-1/2 rounded" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-left">
                      <th className="py-3 pr-4 font-bold tracking-widest uppercase text-xs text-muted-foreground">Title</th>
                      <th className="py-3 pr-4 font-bold tracking-widest uppercase text-xs text-muted-foreground">Category</th>
                      <th className="py-3 pr-4 font-bold tracking-widest uppercase text-xs text-muted-foreground">Author</th>
                      <th className="py-3 pr-4 font-bold tracking-widest uppercase text-xs text-muted-foreground">Featured</th>
                      <th className="py-3 font-bold tracking-widest uppercase text-xs text-muted-foreground">Published</th>
                    </tr>
                  </thead>
                  <tbody>
                    {blogPosts?.map((post) => (
                      <tr key={post.id} className="border-b border-border/40 hover:bg-secondary/50 transition-colors">
                        <td className="py-3 pr-4">
                          <Link href={`/blog/${post.slug}`} className="font-medium hover:text-accent transition-colors">
                            {post.name}
                          </Link>
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{post.postSummary}</p>
                        </td>
                        <td className="py-3 pr-4">
                          <span className="text-xs bg-secondary px-2 py-1 rounded">{post.category}</span>
                        </td>
                        <td className="py-3 pr-4 text-muted-foreground">{post.author}</td>
                        <td className="py-3 pr-4">
                          {post.featured && <Star className="h-4 w-4 text-accent fill-accent" />}
                        </td>
                        <td className="py-3 text-muted-foreground text-xs">
                          {new Date(post.createdOn).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        {/* Portfolio Collection */}
        <section className="py-12 border-b border-border">
          <div className="container">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <Image className="h-5 w-5 text-accent" />
                <h3 className="font-serif text-2xl font-bold">Portfolio</h3>
                <span className="text-xs bg-accent/10 text-accent px-2 py-1 rounded-full font-medium">
                  {portfolio?.length || 0} items
                </span>
              </div>
              <Link href="/gallery">
                <Button variant="outline" size="sm" className="rounded-none text-xs">
                  View Gallery <ExternalLink className="h-3 w-3 ml-1" />
                </Button>
              </Link>
            </div>

            {portfolioLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="bg-secondary rounded-lg p-4 animate-pulse">
                    <div className="bg-muted h-24 rounded mb-2" />
                    <div className="bg-muted h-4 w-3/4 rounded" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {portfolio?.map((item) => (
                  <div key={item.id} className="bg-secondary rounded-lg p-4 border border-border/40 hover:border-accent/40 transition-colors">
                    <div className="aspect-square bg-muted rounded mb-3 flex items-center justify-center">
                      <Image className="h-8 w-8 text-muted-foreground/30" />
                    </div>
                    <h4 className="font-medium text-sm mb-1 line-clamp-1">{item.name}</h4>
                    <p className="text-xs text-muted-foreground">{item.category}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-[10px] bg-background px-1.5 py-0.5 rounded">{item.medium}</span>
                      {item.availableAsPrint && (
                        <span className="text-[10px] bg-accent/10 text-accent px-1.5 py-0.5 rounded">Print</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Resources Collection */}
        <section className="py-12 border-b border-border">
          <div className="container">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <Link2 className="h-5 w-5 text-accent" />
                <h3 className="font-serif text-2xl font-bold">Resources</h3>
                <span className="text-xs bg-accent/10 text-accent px-2 py-1 rounded-full font-medium">
                  {resources?.length || 0} items
                </span>
              </div>
              <Link href="/resources">
                <Button variant="outline" size="sm" className="rounded-none text-xs">
                  View Resources <ExternalLink className="h-3 w-3 ml-1" />
                </Button>
              </Link>
            </div>

            {resourcesLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="bg-secondary rounded-lg p-4 animate-pulse">
                    <div className="bg-muted h-4 w-1/2 rounded mb-2" />
                    <div className="bg-muted h-3 w-3/4 rounded" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {resources?.map((resource) => (
                  <div key={resource.id} className="bg-secondary rounded-lg p-4 border border-border/40 hover:border-accent/40 transition-colors">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-sm">{resource.name}</h4>
                      {resource.featured && <Star className="h-3 w-3 text-accent fill-accent flex-shrink-0" />}
                    </div>
                    <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{resource.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] bg-background px-1.5 py-0.5 rounded">{resource.category}</span>
                      {resource.url && (
                        <a
                          href={resource.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-accent text-xs hover:underline flex items-center gap-1"
                        >
                          Visit <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Featured Content */}
        <section className="py-12">
          <div className="container">
            <h3 className="font-serif text-2xl font-bold mb-8">Featured Content</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Featured Posts */}
              <div>
                <h4 className="font-bold tracking-widest uppercase text-xs text-accent mb-4">Featured Posts</h4>
                <div className="space-y-3">
                  {featuredPosts?.map((post) => (
                    <Link
                      key={post.id}
                      href={`/blog/${post.slug}`}
                      className="block bg-secondary rounded-lg p-4 border border-border/40 hover:border-accent/40 transition-colors"
                    >
                      <h5 className="font-medium text-sm mb-1">{post.name}</h5>
                      <p className="text-xs text-muted-foreground line-clamp-1">{post.postSummary}</p>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Featured Resources */}
              <div>
                <h4 className="font-bold tracking-widest uppercase text-xs text-accent mb-4">Featured Resources</h4>
                <div className="space-y-3">
                  {featuredResources?.map((resource) => (
                    <a
                      key={resource.id}
                      href={resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block bg-secondary rounded-lg p-4 border border-border/40 hover:border-accent/40 transition-colors"
                    >
                      <h5 className="font-medium text-sm mb-1">{resource.name}</h5>
                      <p className="text-xs text-muted-foreground line-clamp-1">{resource.description}</p>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Webhook Monitoring */}
        <section className="py-12 border-b border-border">
          <div className="container max-w-4xl">
            <div className="flex items-center gap-3 mb-8">
              <Activity className="h-5 w-5 text-accent" />
              <h3 className="font-serif text-2xl font-bold">Webhook Monitoring</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Webhook Status */}
              <div className="bg-secondary rounded-lg p-6 border border-border/40">
                <h4 className="font-bold text-sm mb-4">Webhook Status</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Endpoint</span>
                    <code className="text-xs bg-background px-2 py-1 rounded">/api/webhooks/webflow</code>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Status</span>
                    <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/20 text-xs">
                      Active
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Events Received</span>
                    <span className="text-sm font-medium">{webhookLog?.length || 0}</span>
                  </div>
                </div>
              </div>

              {/* Manual Sync Controls */}
              <div className="bg-secondary rounded-lg p-6 border border-border/40">
                <h4 className="font-bold text-sm mb-4">Manual Sync</h4>
                <div className="space-y-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full rounded-none text-xs"
                    onClick={() => syncMutation.mutate({ collection: "all" })}
                    disabled={syncMutation.isPending}
                  >
                    {syncMutation.isPending ? "Syncing..." : "Sync All Collections"}
                  </Button>
                  <div className="grid grid-cols-3 gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-none text-xs"
                      onClick={() => syncMutation.mutate({ collection: "blogPosts" })}
                      disabled={syncMutation.isPending}
                    >
                      Blog
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-none text-xs"
                      onClick={() => syncMutation.mutate({ collection: "portfolio" })}
                      disabled={syncMutation.isPending}
                    >
                      Portfolio
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-none text-xs"
                      onClick={() => syncMutation.mutate({ collection: "resources" })}
                      disabled={syncMutation.isPending}
                    >
                      Resources
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Webhook Events */}
            <div className="mt-6">
              <h4 className="font-bold text-sm mb-4">Recent Events</h4>
              {webhookLog && webhookLog.length > 0 ? (
                <div className="bg-secondary rounded-lg border border-border/40 divide-y divide-border/40">
                  {webhookLog.map((event: any, idx: number) => (
                    <div key={idx} className="flex items-center justify-between p-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`h-2 w-2 rounded-full flex-shrink-0 ${
                            event.verified && event.synced
                              ? "bg-green-500"
                              : event.verified
                              ? "bg-yellow-500"
                              : "bg-red-500"
                          }`}
                        />
                        <div>
                          <p className="text-sm font-mono">{event.triggerType}</p>
                          {event.collectionName && (
                            <p className="text-xs text-muted-foreground">Collection: {event.collectionName}</p>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">
                          {new Date(event.timestamp).toLocaleTimeString()}
                        </p>
                        <div className="flex gap-1 mt-1">
                          {event.verified && (
                            <Badge variant="outline" className="text-[10px] px-1 py-0">Verified</Badge>
                          )}
                          {event.synced && (
                            <Badge variant="outline" className="text-[10px] px-1 py-0 bg-green-500/10 text-green-600 border-green-500/20">Synced</Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-secondary rounded-lg border border-border/40 p-8 text-center">
                  <Activity className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No webhook events received yet</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Configure webhooks in Webflow to enable real-time sync
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Webflow Integration Info */}
        <section className="py-12 bg-secondary">
          <div className="container max-w-3xl">
            <h3 className="font-serif text-2xl font-bold mb-6 text-center">Webflow Connector Capabilities</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { title: "CMS Collections", desc: "Read, create, update, and publish CMS items across 3 collections (Blog, Portfolio, Resources)" },
                { title: "Page Management", desc: "List pages, update SEO settings, manage page content and metadata for 15 site pages" },
                { title: "Site Publishing", desc: "Publish site changes, manage site settings, and deploy updates to the Webflow subdomain" },
                { title: "Component System", desc: "List, read, and update reusable components and their properties across the site" },
                { title: "Asset Management", desc: "Upload and manage media assets, create folders, and organize design files" },
                { title: "Designer Tools", desc: "Create elements, manage styles, build page layouts, and control visual design programmatically" },
              ].map((item, i) => (
                <div key={i} className="bg-background rounded-lg p-6 border border-border/40">
                  <h4 className="font-bold text-sm mb-2">{item.title}</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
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
