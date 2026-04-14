import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { ArrowRight, Instagram, Mail, MapPin, Phone, Send, CheckCircle } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import { useState } from "react";
import { Link } from "wouter";
import CartDrawer from "@/components/CartDrawer";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";

export default function Contact() {
  const { user } = useAuth();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const contactMutation = trpc.contact.submit.useMutation({
    onSuccess: (data) => {
      setSubmitted(true);
      toast.success(data.message);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to send message. Please try again.");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      toast.error("Please fill in all required fields.");
      return;
    }
    contactMutation.mutate(formData);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <SiteHeader onCartOpen={() => setIsCartOpen(true)} />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative py-24 md:py-32 bg-primary text-primary-foreground overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-10 left-10 w-64 h-64 border border-primary-foreground/20 rotate-12"></div>
            <div className="absolute bottom-10 right-10 w-48 h-48 border border-primary-foreground/20 -rotate-6"></div>
          </div>
          <div className="container relative z-10 text-center">
            <p className="text-xs tracking-[0.3em] uppercase mb-6 opacity-70">Get in Touch</p>
            <h2 className="font-serif text-4xl md:text-6xl font-bold tracking-tight mb-6">
              Let's Connect
            </h2>
            <p className="text-lg md:text-xl max-w-2xl mx-auto opacity-80 font-sans">
              Have questions about our products, want to connect or collab, just say hi, or propose community initiatives? We'd love to hear from you.
            </p>
          </div>
        </section>

        {/* Contact Info Cards */}
        <section className="py-16 bg-secondary/30">
          <div className="container">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              <div className="bg-card text-card-foreground border border-border p-8 text-center group hover:border-accent transition-colors">
                <div className="w-12 h-12 mx-auto mb-4 flex items-center justify-center border border-border group-hover:border-accent transition-colors">
                  <Mail className="h-5 w-5" />
                </div>
                <h3 className="font-serif text-lg font-bold mb-2">Email</h3>
                <p className="text-sm text-muted-foreground">elv48.support@protonmail.com</p>
              </div>
              <div className="bg-card text-card-foreground border border-border p-8 text-center group hover:border-accent transition-colors">
                <div className="w-12 h-12 mx-auto mb-4 flex items-center justify-center border border-border group-hover:border-accent transition-colors">
                  <MapPin className="h-5 w-5" />
                </div>
                <h3 className="font-serif text-lg font-bold mb-2">Location</h3>
                <p className="text-sm text-muted-foreground">San Gabriel Valley, CA</p>
              </div>
              <div className="bg-card text-card-foreground border border-border p-8 text-center group hover:border-accent transition-colors">
                <div className="w-12 h-12 mx-auto mb-4 flex items-center justify-center border border-border group-hover:border-accent transition-colors">
                  <Instagram className="h-5 w-5" />
                </div>
                <h3 className="font-serif text-lg font-bold mb-2">Social</h3>
                <p className="text-sm text-muted-foreground">@visionst48</p>
              </div>
            </div>
          </div>
        </section>

        {/* Contact Form */}
        <section className="py-20">
          <div className="container max-w-2xl mx-auto">
            {submitted ? (
              <div className="text-center py-16">
                <div className="w-16 h-16 mx-auto mb-6 flex items-center justify-center border-2 border-accent">
                  <CheckCircle className="h-8 w-8 text-accent" />
                </div>
                <h3 className="font-serif text-3xl font-bold mb-4">Message Sent</h3>
                <p className="text-muted-foreground mb-8">
                  Thank you for reaching out. We'll get back to you as soon as possible.
                </p>
                <Button
                  onClick={() => {
                    setSubmitted(false);
                    setFormData({ name: "", email: "", subject: "", message: "" });
                  }}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  Send Another Message
                </Button>
              </div>
            ) : (
              <>
                <div className="text-center mb-12">
                  <h3 className="font-serif text-3xl md:text-4xl font-bold mb-4">Send a Message</h3>
                  <p className="text-muted-foreground">
                    Whether it's about collaboration, community support, or just to say hello — we're here.
                  </p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium tracking-wide uppercase mb-2">Name *</label>
                      <Input
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Your name"
                        className="border-border bg-background h-12"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium tracking-wide uppercase mb-2">Email *</label>
                      <Input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="your@email.com"
                        className="border-border bg-background h-12"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium tracking-wide uppercase mb-2">Subject</label>
                    <Input
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      placeholder="What's this about?"
                      className="border-border bg-background h-12"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium tracking-wide uppercase mb-2">Message *</label>
                    <textarea
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Your message..."
                      rows={6}
                      className="w-full border border-border bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                      required
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={contactMutation.isPending}
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90 h-14 text-sm tracking-widest uppercase font-medium"
                  >
                    {contactMutation.isPending ? (
                      "Sending..."
                    ) : (
                      <span className="flex items-center gap-2">
                        <Send className="h-4 w-4" />
                        Send Message
                      </span>
                    )}
                  </Button>
                </form>
              </>
            )}
          </div>
        </section>

        {/* FAQ Teaser */}
        <section className="py-16 bg-secondary/30 border-t border-border">
          <div className="container text-center">
            <h3 className="font-serif text-2xl font-bold mb-4">Have Questions?</h3>
            <p className="text-muted-foreground mb-6 max-w-lg mx-auto">
              Check out our frequently asked questions for quick answers about orders, mindfulness practices, and community programs.
            </p>
            <Link href="/faq">
              <Button variant="outline" className="tracking-widest uppercase text-xs h-12 px-8 border-foreground text-foreground hover:bg-foreground hover:text-background">
                View FAQ <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-foreground text-background py-16">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            <div>
              <h3 className="font-serif text-xl font-bold mb-4">VISIONST48</h3>
              <p className="text-sm opacity-60 leading-relaxed">Building tomorrow in the now. Mindful living through community, creativity, and conscious design.</p>
            </div>
            <div>
              <h4 className="text-xs tracking-widest uppercase font-medium mb-4 opacity-60">Explore</h4>
              <div className="space-y-2">
                <Link href="/" className="block text-sm opacity-80 hover:opacity-100 transition-opacity">Home</Link>
                <Link href="/shop" className="block text-sm opacity-80 hover:opacity-100 transition-opacity">Shop</Link>

                <Link href="/gallery" className="block text-sm opacity-80 hover:opacity-100 transition-opacity">Gallery</Link>
              </div>
            </div>
            <div>
              <h4 className="text-xs tracking-widest uppercase font-medium mb-4 opacity-60">Community</h4>
              <div className="space-y-2">
                <Link href="/resources" className="block text-sm opacity-80 hover:opacity-100 transition-opacity">Resources</Link>
                <Link href="/faq" className="block text-sm opacity-80 hover:opacity-100 transition-opacity">FAQ</Link>
                <Link href="/contact" className="block text-sm opacity-80 hover:opacity-100 transition-opacity">Contact</Link>
              </div>
            </div>
            <div>
              <h4 className="text-xs tracking-widest uppercase font-medium mb-4 opacity-60">Connect</h4>
              <div className="flex gap-4">
                <a href="https://instagram.com/visionst48" target="_blank" rel="noopener noreferrer" className="opacity-60 hover:opacity-100 transition-opacity">
                  <Instagram className="h-5 w-5" />
                </a>
                <a href="https://ko-fi.com/48axiom" target="_blank" rel="noopener noreferrer" className="opacity-60 hover:opacity-100 transition-opacity">
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path d="M23.881 8.948c-.773-4.085-4.859-4.593-4.859-4.593H.723c-.604 0-.679.798-.679.798s-.082 7.324-.022 11.822c.164 2.424 2.586 2.672 2.586 2.672s8.267-.023 11.966-.049c2.438-.426 2.683-2.566 2.658-3.734 4.352.24 7.422-2.831 6.649-6.916zm-11.062 3.511c-1.246 1.453-4.011 3.976-4.011 3.976s-.121.119-.31.023c-.076-.057-.108-.09-.108-.09-.443-.441-3.368-3.049-4.034-3.954-.709-.965-1.041-2.7-.091-3.71.951-1.01 3.005-1.086 4.363.407 0 0 1.565-1.782 3.468-.963 1.904.82 1.832 3.011.723 4.311zm6.173.478c-.928.116-1.682.028-1.682.028V7.284h1.77s1.971.551 1.971 2.638c0 1.913-.985 2.667-2.059 3.015z"/></svg>
                </a>
                <a href="https://github.com/QuantumStillness" target="_blank" rel="noopener noreferrer" className="opacity-60 hover:opacity-100 transition-opacity">
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
                </a>
                <a href="https://visionst48.etsy.com" target="_blank" rel="noopener noreferrer" className="opacity-60 hover:opacity-100 transition-opacity" title="Shop on Etsy">
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path d="M16.875 8.375V6.75h-6.75v1.625h1.313V15h-1.313v1.625h6.75V15h-1.313V8.375h1.313zM24 12c0 6.627-5.373 12-12 12S0 18.627 0 12 5.373 0 12 0s12 5.373 12 12zm-5.25-5.5h-13.5v11h13.5v-11z"/></svg>
                </a>
              </div>
              <p className="text-xs opacity-40 mt-6">From the SGV with Love</p>
            </div>
          </div>
          <div className="border-t border-background/10 mt-12 pt-8 text-center">
            <p className="text-xs opacity-40">&copy; {new Date().getFullYear()} VisionSt48. Community Resilience. All rights reserved.</p>
          </div>
        </div>
      </footer>

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </div>
  );
}
