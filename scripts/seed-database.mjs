import { drizzle } from "drizzle-orm/mysql2";
import { blogPosts, orders, subscribers } from "../drizzle/schema.js";
import * as dotenv from "dotenv";

dotenv.config();

const db = drizzle(process.env.DATABASE_URL);

const sampleBlogPosts = [
  {
    title: "Crafting Miracles in Dim Light: The VisionSt48 Philosophy",
    slug: "crafting-miracles-in-dim-light",
    excerpt: "Discover how mindfulness and intentional design intersect to create transformative experiences in everyday life.",
    content: `# Crafting Miracles in Dim Light

At VisionSt48, we believe that transformation doesn't require grand gestures or perfect conditions. Like a photographer working in dim light, we learn to see beauty and possibility in the shadows—those quiet moments between breaths, the spaces where intention meets action.

## The Practice of Presence

Mindfulness isn't about escaping reality; it's about engaging with it more fully. When we slow down and pay attention, we discover that every moment contains infinite potential. The practice isn't to change who we are, but to remember who we've always been.

## Design as Meditation

Our approach to design mirrors this philosophy. Each piece we create—from apparel to journals—is an invitation to pause, reflect, and reconnect with your authentic self. The process of choosing what to wear, what to write, what to carry becomes a daily ritual of self-expression and self-discovery.

## Building Tomorrow in the Now

We don't wait for perfect conditions to begin. We start where we are, with what we have, and trust that consistent practice compounds into profound transformation. This is the essence of "building tomorrow in the now"—recognizing that every choice, every moment, every breath is shaping our future.`,
    coverImage: "https://cdn.manus.space/visionst48/blog-philosophy.jpg",
    tags: "philosophy,mindfulness,design,transformation",
    status: "published",
    publishedAt: new Date("2025-02-01"),
  },
  {
    title: "The Four Lines: A Framework for Mindful Living",
    slug: "the-four-lines-framework",
    excerpt: "Explore the Elevate, Integrate, Radiate, and Cultivate framework that guides our approach to mindful design and daily practice.",
    content: `# The Four Lines: A Framework for Mindful Living

The VisionSt48 framework is built on four interconnected practices, each representing a different aspect of mindful living. Together, they create a holistic approach to personal growth and creative expression.

## Elevate (ELV48)

**Morning Intention & Aspiration**

Elevate is about starting each day with clarity and purpose. It's the practice of setting intentions that align with your deepest values and highest aspirations. This isn't about productivity or achievement—it's about remembering what matters most.

*Daily Practice:* Begin each morning by asking, "What wants to emerge through me today?"

## Integrate (DEI)

**Afternoon Embodiment & Action**

Integration is where intention meets reality. It's the practice of bringing mindfulness into everyday activities, transforming routine tasks into opportunities for presence and creativity.

*Daily Practice:* Choose one ordinary activity and do it with complete attention—washing dishes, walking, listening.

## Radiate (RAD48)

**Evening Expression & Connection**

Radiate is about sharing your authentic self with the world. It's the practice of creative expression, whether through art, conversation, or simply being present with others.

*Daily Practice:* Create something—a photo, a poem, a meal—and share it without attachment to outcome.

## Cultivate (CUL48)

**Night Reflection & Integration**

Cultivation is the practice of reflection and integration. It's where we harvest the lessons of the day and plant seeds for tomorrow's growth.

*Daily Practice:* Journal three moments of awareness from your day—what you noticed, what you learned, what you're grateful for.`,
    coverImage: "https://cdn.manus.space/visionst48/blog-four-lines.jpg",
    tags: "framework,practice,mindfulness,daily-ritual",
    status: "published",
    publishedAt: new Date("2025-02-05"),
  },
  {
    title: "Shadow Work: Embracing the Dim Light Within",
    slug: "shadow-work-embracing-dim-light",
    excerpt: "A guide to working with the parts of ourselves we've hidden away, inspired by Carl Jung's concept of the shadow self.",
    content: `# Shadow Work: Embracing the Dim Light Within

The shadow isn't something to fear or eliminate—it's an essential part of who we are. Like the dim light that gives depth to a photograph, our shadow aspects provide contrast and dimension to our personality.

## What is Shadow Work?

Shadow work, a concept developed by Carl Jung, involves exploring the parts of ourselves we've repressed, denied, or hidden away. These aren't necessarily "bad" traits—they're simply aspects of ourselves we've learned to suppress because they didn't fit our self-image or weren't accepted by others.

## The Practice of Integration

Shadow work isn't about fixing yourself—you're not broken. It's about integration: bringing hidden aspects into conscious awareness so they can be expressed in healthy, creative ways.

### Steps for Shadow Work:

1. **Notice Your Triggers**: What situations or people provoke strong emotional reactions? These are often mirrors reflecting your shadow.

2. **Question Your Judgments**: When you judge others harshly, ask: "What part of myself am I seeing in them?"

3. **Dialogue with Your Shadow**: Journal as if your shadow self is speaking. What does it want to say? What needs does it have?

4. **Find Creative Expression**: Give your shadow aspects healthy outlets through art, movement, or play.

## The Gift of the Shadow

When we integrate our shadow, we reclaim lost energy and creativity. We become more whole, more authentic, more alive. The dim light becomes a source of depth and beauty rather than something to fear.`,
    coverImage: "https://cdn.manus.space/visionst48/blog-shadow-work.jpg",
    tags: "shadow-work,jung,integration,psychology",
    status: "published",
    publishedAt: new Date("2025-02-10"),
  },
  {
    title: "Mindful Apparel: Wearing Your Intentions",
    slug: "mindful-apparel-wearing-intentions",
    excerpt: "How the clothes we wear can become daily reminders of our values and aspirations.",
    content: `# Mindful Apparel: Wearing Your Intentions

Every morning, we make choices about what to wear. Usually, these decisions are unconscious—driven by habit, weather, or social expectations. But what if getting dressed could become a mindful practice?

## Clothing as Ritual

At VisionSt48, we design apparel that serves as wearable reminders of your intentions. Each piece carries a message, a symbol, or a phrase that resonates with our core philosophy. When you put on a VisionSt48 hoodie or cap, you're not just choosing an outfit—you're choosing to align with your values.

## The Power of Symbols

Symbols work on our subconscious mind. When you wear something that represents your aspirations, you're constantly reminded of who you're becoming. It's like carrying a vision board with you throughout the day.

### Our Design Philosophy:

- **Minimalist Aesthetics**: Clean lines and thoughtful details that don't overwhelm
- **Meaningful Messages**: Every design element has intention behind it
- **Sustainable Choices**: Print-on-demand production reduces waste
- **Comfortable Quality**: Materials that feel good and last

## Making It Personal

The most powerful aspect of mindful apparel is the meaning you bring to it. Our designs are starting points—invitations to reflect on your own journey and what you want to embody.

*Reflection Question:* If your clothing could speak, what would you want it to say about who you are and who you're becoming?`,
    coverImage: "https://cdn.manus.space/visionst48/blog-mindful-apparel.jpg",
    tags: "apparel,design,mindfulness,intention",
    status: "published",
    publishedAt: new Date("2025-02-14"),
  },
  {
    title: "The 84-Day Journey: Transforming Through Practice",
    slug: "84-day-journey-transformation",
    excerpt: "An introduction to our structured mindfulness practice designed to create lasting change through consistent daily engagement.",
    content: `# The 84-Day Journey: Transforming Through Practice

Why 84 days? Because transformation isn't instantaneous—it's the result of consistent practice over time. Our 84-day journey is structured in three 28-day phases, each building on the previous one to create lasting change.

## Phase 1: Foundation (Days 1-28)

**Establishing the Practice**

The first phase is about building the habit of daily mindfulness. You'll learn the basic practices of the four lines (Elevate, Integrate, Radiate, Cultivate) and begin to notice patterns in your thoughts and behaviors.

*Focus:* Consistency over perfection. Show up every day, even if just for five minutes.

## Phase 2: Deepening (Days 29-56)

**Going Beneath the Surface**

With the foundation established, phase two invites you to go deeper. This is where shadow work begins, where you start to question assumptions and explore hidden aspects of yourself.

*Focus:* Curiosity and compassion. Approach your discoveries with kindness.

## Phase 3: Integration (Days 57-84)

**Living Your Practice**

The final phase is about integration—bringing your practice into all areas of life. You'll develop your own rituals, adapt practices to your unique needs, and begin to see how mindfulness transforms not just your inner world but your relationships and creative work.

*Focus:* Authenticity and expression. Let your practice become uniquely yours.

## Beyond 84 Days

The journey doesn't end at day 84. By then, you'll have established a foundation for lifelong practice. Many people choose to repeat the journey, discovering new depths each time.

*Ready to begin?* Check out our AlignFlow Journal, designed specifically to guide you through this transformative process.`,
    coverImage: "https://cdn.manus.space/visionst48/blog-84-day-journey.jpg",
    tags: "84-day-journey,practice,transformation,journal",
    status: "published",
    publishedAt: new Date("2025-02-17"),
  },
];

const sampleSubscribers = [
  { email: "mindful@example.com", name: "Alex Chen" },
  { email: "creative@example.com", name: "Jordan Smith" },
  { email: "seeker@example.com", name: "Taylor Johnson" },
];

const sampleOrders = [
  {
    orderNumber: "VST48-001",
    customerEmail: "customer1@example.com",
    customerName: "Sample Customer",
    shippingAddress1: "123 Mindful Way",
    shippingCity: "San Francisco",
    shippingState: "CA",
    shippingZip: "94102",
    shippingCountry: "US",
    items: JSON.stringify([
      {
        productId: "sample-hoodie",
        title: "Elevate Liminal Cloud Zip Hoodie",
        quantity: 1,
        price: 4848,
      },
    ]),
    subtotal: 4848,
    shipping: 500,
    tax: 400,
    total: 5748,
    status: "delivered",
    trackingNumber: "1Z999AA10123456784",
    createdAt: new Date("2025-01-15"),
  },
  {
    orderNumber: "VST48-002",
    customerEmail: "customer2@example.com",
    customerName: "Another Customer",
    shippingAddress1: "456 Creative Blvd",
    shippingCity: "Portland",
    shippingState: "OR",
    shippingZip: "97201",
    shippingCountry: "US",
    items: JSON.stringify([
      {
        productId: "sample-tee",
        title: "DEI Oversized Boxy Tee",
        quantity: 2,
        price: 3248,
      },
    ]),
    subtotal: 6496,
    shipping: 500,
    tax: 520,
    total: 7516,
    status: "shipped",
    trackingNumber: "1Z999AA10123456785",
    createdAt: new Date("2025-02-01"),
  },
];

async function seed() {
  console.log("🌱 Seeding database...");

  try {
    // Insert blog posts
    console.log("📝 Inserting blog posts...");
    for (const post of sampleBlogPosts) {
      await db.insert(blogPosts).values(post);
    }
    console.log(`✅ Inserted ${sampleBlogPosts.length} blog posts`);

    // Insert subscribers
    console.log("📧 Inserting newsletter subscribers...");
    for (const subscriber of sampleSubscribers) {
      await db.insert(subscribers).values(subscriber);
    }
    console.log(`✅ Inserted ${sampleSubscribers.length} subscribers`);

    // Insert orders
    console.log("🛍️  Inserting sample orders...");
    for (const order of sampleOrders) {
      await db.insert(orders).values(order);
    }
    console.log(`✅ Inserted ${sampleOrders.length} orders`);

    console.log("🎉 Database seeded successfully!");
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  }
}

seed();
