import SiteHeader from "@/components/SiteHeader";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { ArrowRight, ChevronDown, Instagram } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import CartDrawer from "@/components/CartDrawer";
import { useCart } from "@/contexts/CartContext";

interface FAQItem {
  question: string;
  answer: string;
  category: string;
}

const faqData: FAQItem[] = [
  // Orders & Shipping
  {
    category: "Orders & Shipping",
    question: "How long does shipping take?",
    answer: "Most orders are fulfilled within 3-7 business days. Since our products are made to order, production takes 2-5 days, followed by 3-7 days for standard shipping within the US. International orders may take 7-14 business days."
  },
  {
    category: "Orders & Shipping",
    question: "Do you offer free shipping?",
    answer: "Yes! We offer free shipping on all orders over $48. For orders under $48, a flat rate shipping fee of $5 applies for US domestic orders."
  },
  {
    category: "Orders & Shipping",
    question: "Can I track my order?",
    answer: "Absolutely. Once your order ships, you'll receive a confirmation email with a tracking number. You can use this to track your package through the carrier's website."
  },
  {
    category: "Orders & Shipping",
    question: "What is your return policy?",
    answer: "We want you to love your purchase. If there's a quality issue or defect, please contact us within 30 days of delivery and we'll arrange a replacement or refund. Due to the custom nature of our products, we cannot accept returns for change of mind."
  },
  // Products
  {
    category: "Products",
    question: "What are your products made from?",
    answer: "Our apparel is made from high-quality, sustainably sourced materials. We prioritize organic cotton and eco-friendly fabrics where possible. Each product description includes detailed material information."
  },
  {
    category: "Products",
    question: "What are the brand lines (elevate, integrate, radiate, etc.)?",
    answer: "Our brand is built around seven core lines: Elevate (elv48), Integrate (integr48), Radiate (radi48), Meditate (metit48), Motivate (motiv48), Resonate (reson48), and Cultivate (cultiv48). Each line represents a different aspect of mindful living and is reflected in our apparel designs, journal themes, and community practices."
  },
  {
    category: "Products",
    question: "Do you sell stickers and journals?",
    answer: "Yes! In addition to apparel, we offer mindfulness journals (including our signature 84-day AlignFlow journal) and sticker designs showcasing the San Gabriel Valley and our brand philosophy. Check our shop for the latest offerings."
  },
  // Mindfulness & Practice
  {
    category: "Mindfulness & Practice",
    question: "What is the 84-day mindfulness journey?",
    answer: "The 84-day journey is our signature mindfulness program divided into three 28-day phases. Each day includes guided prompts, reflections, creative activities, and emotional check-ins designed to help you develop mindful habits and achieve a state of flow."
  },
  {
    category: "Mindfulness & Practice",
    question: "Do I need to create an account to use the daily practice?",
    answer: "You can explore the daily prompts without an account. However, creating an account allows you to track your progress, save reflections, and participate in community features."
  },
  {
    category: "Mindfulness & Practice",
    question: "What is the AlignFlow framework?",
    answer: "AlignFlow is our proprietary framework for mindful living that integrates journaling, visualization, metacognition, and creative expression. It draws from diverse philosophical traditions and is designed to help you align your thoughts, intentions, and actions."
  },
  // Community
  {
    category: "Community",
    question: "How does VisionSt48 support the community?",
    answer: "A percentage of our gains and investments are poured into community and environmental justice initiatives through our platform. We support communities in recovery from natural disasters, collaborate on best practices, and provide mutual aid support."
  },
  {
    category: "Community",
    question: "What does 'From the SGV with Love' mean?",
    answer: "SGV stands for San Gabriel Valley in Southern California. It's where VisionSt48 was born and represents our deep connection to local community, culture, and resilience. Our designs celebrate the beauty and spirit of the SGV."
  },
  {
    category: "Community",
    question: "Can I collaborate with VisionSt48?",
    answer: "We love collaborations! Whether you're an artist, musician, poet, or community organizer, we're always open to creative partnerships. Reach out through our contact page and let's create something meaningful together."
  },
];

function FAQAccordion({ items }: { items: FAQItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="divide-y divide-border border-t border-b border-border">
      {items.map((item, index) => (
        <div key={index} className="group">
          <button
            onClick={() => setOpenIndex(openIndex === index ? null : index)}
            className="w-full flex items-center justify-between py-6 px-2 text-left hover:bg-secondary/30 transition-colors"
          >
            <span className="font-serif text-lg font-medium pr-8">{item.question}</span>
            <ChevronDown
              className={`h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-300 ${
                openIndex === index ? "rotate-180" : ""
              }`}
            />
          </button>
          <div
            className={`overflow-hidden transition-all duration-300 ${
              openIndex === index ? "max-h-96 pb-6" : "max-h-0"
            }`}
          >
            <p className="px-2 text-muted-foreground leading-relaxed">{item.answer}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function FAQ() {
  const { user } = useAuth();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { totalItems } = useCart();
  const [activeCategory, setActiveCategory] = useState("all");

  const categories = ["all", ...Array.from(new Set(faqData.map(f => f.category)))];
  const filteredFAQ = activeCategory === "all" ? faqData : faqData.filter(f => f.category === activeCategory);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <SiteHeader onCartOpen={() => setIsCartOpen(true)} />

      <main className="flex-1">
        {/* Hero */}
        <section className="py-24 md:py-32 bg-primary text-primary-foreground">
          <div className="container text-center">
            <p className="text-xs tracking-[0.3em] uppercase mb-6 opacity-70">Support</p>
            <h2 className="font-serif text-4xl md:text-6xl font-bold tracking-tight mb-6">
              Frequently Asked Questions
            </h2>
            <p className="text-lg md:text-xl max-w-2xl mx-auto opacity-80 font-sans">
              Everything you need to know about our products, mindfulness practices, and community.
            </p>
          </div>
        </section>

        {/* Category Filter */}
        <section className="py-8 border-b border-border">
          <div className="container max-w-3xl mx-auto">
            <div className="flex flex-wrap gap-3 justify-center">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 text-xs tracking-widest uppercase font-medium border transition-colors ${
                    activeCategory === cat
                      ? "bg-foreground text-background border-foreground"
                      : "bg-transparent text-foreground border-border hover:border-foreground"
                  }`}
                >
                  {cat === "all" ? "All Questions" : cat}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ List */}
        <section className="py-16">
          <div className="container max-w-3xl mx-auto">
            <FAQAccordion items={filteredFAQ} />
          </div>
        </section>

        {/* Still Have Questions CTA */}
        <section className="py-16 bg-secondary/30 border-t border-border">
          <div className="container text-center">
            <h3 className="font-serif text-2xl font-bold mb-4">Still Have Questions?</h3>
            <p className="text-muted-foreground mb-6 max-w-lg mx-auto">
              Can't find what you're looking for? Reach out to us directly and we'll get back to you as soon as possible.
            </p>
            <Link href="/contact">
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90 tracking-widest uppercase text-xs h-12 px-8">
                Contact Us <ArrowRight className="ml-2 h-4 w-4" />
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
