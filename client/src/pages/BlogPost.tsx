import { trpc } from "@/lib/trpc";
import { ArrowLeft, Calendar, Share2, User } from "lucide-react";
import { Link, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { SocialShare } from "@/components/SocialShare";

export default function BlogPost() {
  const params = useParams<{ slug: string }>();
  const { data: post, isLoading } = trpc.webflow.blogPostBySlug.useQuery(
    { slug: params.slug || "" },
    { enabled: !!params.slug }
  );

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background text-foreground">
        <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
          <div className="container flex h-16 items-center justify-between">
            <Link href="/blog" className="flex items-center gap-2 text-sm font-medium hover:text-accent transition-colors">
              <ArrowLeft className="h-4 w-4" />
              Back to Blog
            </Link>
            <Link href="/">
              <h1 className="font-serif text-xl font-bold tracking-tighter">VISIONST48</h1>
            </Link>
            <div className="w-24" />
          </div>
        </header>
        <main className="flex-1 py-20">
          <div className="container max-w-3xl animate-pulse">
            <div className="bg-muted h-6 w-32 rounded mb-4" />
            <div className="bg-muted h-12 w-3/4 rounded mb-6" />
            <div className="bg-muted h-4 w-full rounded mb-3" />
            <div className="bg-muted h-4 w-5/6 rounded mb-3" />
            <div className="bg-muted h-4 w-4/6 rounded" />
          </div>
        </main>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen flex flex-col bg-background text-foreground">
        <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
          <div className="container flex h-16 items-center justify-between">
            <Link href="/blog" className="flex items-center gap-2 text-sm font-medium hover:text-accent transition-colors">
              <ArrowLeft className="h-4 w-4" />
              Back to Blog
            </Link>
            <Link href="/">
              <h1 className="font-serif text-xl font-bold tracking-tighter">VISIONST48</h1>
            </Link>
            <div className="w-24" />
          </div>
        </header>
        <main className="flex-1 py-20">
          <div className="container max-w-3xl text-center">
            <h2 className="font-serif text-4xl font-bold mb-4">Post Not Found</h2>
            <p className="text-muted-foreground mb-8">The article you're looking for doesn't exist.</p>
            <Link href="/blog">
              <Button className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-none">
                Browse All Articles
              </Button>
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/blog" className="flex items-center gap-2 text-sm font-medium hover:text-accent transition-colors">
            <ArrowLeft className="h-4 w-4" />
            Back to Blog
          </Link>
          <Link href="/">
            <h1 className="font-serif text-xl font-bold tracking-tighter">VISIONST48</h1>
          </Link>
          <Button variant="ghost" size="icon" className="hover:text-accent">
            <Share2 className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <main className="flex-1">
        {/* Article Header */}
        <section className="py-16 bg-secondary border-b border-border">
          <div className="container max-w-3xl">
            <div className="flex items-center gap-3 text-xs font-bold tracking-widest uppercase mb-6">
              <span className="text-accent">{post.category}</span>
              {post.featured && (
                <>
                  <span className="text-muted-foreground">•</span>
                  <span className="bg-accent text-accent-foreground px-2 py-0.5 text-[10px] rounded">Featured</span>
                </>
              )}
            </div>
            <h2 className="font-serif text-4xl md:text-5xl font-bold mb-6 leading-tight">
              {post.name}
            </h2>
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
              {post.postSummary}
            </p>
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <span className="flex items-center gap-2">
                <User className="h-4 w-4" />
                {post.author}
              </span>
              <span className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                {new Date(post.createdOn).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </span>
            </div>
          </div>
        </section>

        {/* Article Body */}
        <section className="py-16">
          <div className="container max-w-3xl">
            <div className="prose prose-lg max-w-none">
              <p className="text-lg leading-relaxed text-muted-foreground mb-8">
                {post.postSummary}
              </p>
              
              <div className="bg-secondary/50 border border-border rounded-lg p-8 my-8">
                <p className="text-sm text-muted-foreground italic">
                  This article is managed through Webflow CMS. Full article content, images, and rich text formatting 
                  can be edited directly in the Webflow visual editor and will appear here automatically.
                </p>
              </div>

              {/* Social Sharing */}
              <div className="border-t border-border pt-8 mt-12">
                <SocialShare
                  url={`/blog/${post.slug}`}
                  title={post.name}
                  description={post.postSummary}
                  hashtags={["VisionSt48", "Mindfulness", "Design"]}
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-4 mt-12">
                <Link href="/blog">
                  <Button variant="outline" className="rounded-none border-foreground">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    More Articles
                  </Button>
                </Link>
                <Link href="/resources">
                  <Button className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-none">
                    Explore Resources
                  </Button>
                </Link>
              </div>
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
