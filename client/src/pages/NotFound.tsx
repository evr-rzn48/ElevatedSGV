import SiteHeader from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { ArrowRight, Home, ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";

export default function NotFound() {
  const [location, setLocation] = useLocation();
  const [countdown, setCountdown] = useState(5);
  const [isRedirecting, setIsRedirecting] = useState(false);

  // Check if this is the /practice route
  const isPracticePage = location === "/practice";

  useEffect(() => {
    // Only auto-redirect for /practice page
    if (isPracticePage) {
      setIsRedirecting(true);
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setLocation("/resources");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [isPracticePage, setLocation]);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <SiteHeader />

      {/* 404 Content */}
      <main className="flex-1 flex items-center justify-center py-20">
        <div className="container max-w-2xl text-center">
          {isRedirecting ? (
            // Practice Page Redirect Message
            <>
              <div className="mb-8">
                <span className="text-accent font-bold tracking-[0.3em] uppercase text-sm">
                  Page Moved
                </span>
              </div>
              <h1 className="font-serif text-6xl md:text-8xl font-bold mb-6 text-foreground">
                Practice
              </h1>
              <p className="text-xl md:text-2xl text-muted-foreground mb-8 leading-relaxed">
                The Practice page has been integrated into our Resources section.
              </p>
              <div className="bg-accent/10 border border-accent/20 rounded-lg p-8 mb-8">
                <p className="text-lg font-medium mb-4">
                  Redirecting to Resources in <span className="text-accent font-bold text-3xl">{countdown}</span> seconds...
                </p>
                <p className="text-sm text-muted-foreground">
                  Find mindfulness practices, community resources, and more in our updated Resources section.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/resources">
                  <Button className="bg-primary text-primary-foreground hover:bg-primary/90 tracking-widest uppercase text-xs h-12 px-8">
                    Go to Resources Now <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/">
                  <Button variant="outline" className="tracking-widest uppercase text-xs h-12 px-8 border-foreground text-foreground hover:bg-foreground hover:text-background">
                    <Home className="mr-2 h-4 w-4" /> Return Home
                  </Button>
                </Link>
              </div>
            </>
          ) : (
            // Generic 404 Message
            <>
              <div className="mb-8">
                <span className="text-accent font-bold tracking-[0.3em] uppercase text-sm">
                  Error 404
                </span>
              </div>
              <h1 className="font-serif text-7xl md:text-9xl font-bold mb-6 text-foreground">
                404
              </h1>
              <p className="text-xl md:text-2xl text-muted-foreground mb-8 leading-relaxed">
                The page you're looking for doesn't exist or has been moved.
              </p>
              <p className="text-lg text-muted-foreground mb-12">
                Let's get you back on track. Explore our collections, discover mindfulness resources, or return home.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
                <Link href="/shop">
                  <div className="border border-border hover:border-accent p-6 transition-all hover:shadow-lg cursor-pointer group">
                    <ShoppingBag className="h-8 w-8 mx-auto mb-3 text-accent" />
                    <h3 className="font-medium mb-2 group-hover:text-accent transition-colors">Shop</h3>
                    <p className="text-sm text-muted-foreground">Browse our collections</p>
                  </div>
                </Link>
                <Link href="/resources">
                  <div className="border border-border hover:border-accent p-6 transition-all hover:shadow-lg cursor-pointer group">
                    <svg className="h-8 w-8 mx-auto mb-3 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                    <h3 className="font-medium mb-2 group-hover:text-accent transition-colors">Resources</h3>
                    <p className="text-sm text-muted-foreground">Explore mindfulness tools</p>
                  </div>
                </Link>
                <Link href="/contact">
                  <div className="border border-border hover:border-accent p-6 transition-all hover:shadow-lg cursor-pointer group">
                    <svg className="h-8 w-8 mx-auto mb-3 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <h3 className="font-medium mb-2 group-hover:text-accent transition-colors">Contact</h3>
                    <p className="text-sm text-muted-foreground">Get in touch</p>
                  </div>
                </Link>
              </div>
              <Link href="/">
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90 tracking-widest uppercase text-xs h-12 px-8">
                  <Home className="mr-2 h-4 w-4" /> Return Home
                </Button>
              </Link>
            </>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-foreground text-background py-12 border-t border-border">
        <div className="container text-center">
          <p className="text-sm opacity-60">
            © {new Date().getFullYear()} VisionSt48. Building Tomorrow in the Now.
          </p>
        </div>
      </footer>
    </div>
  );
}
