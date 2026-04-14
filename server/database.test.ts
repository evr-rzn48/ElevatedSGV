import { describe, expect, it } from "vitest";
import * as db from "./db";

describe("Blog Post Queries", () => {
  it("should fetch all published blog posts", async () => {
    const posts = await db.getAllBlogPosts();
    expect(Array.isArray(posts)).toBe(true);
    expect(posts.length).toBeGreaterThan(0);
    
    // Verify all posts are published
    posts.forEach(post => {
      expect(post.status).toBe("published");
    });
    
    console.log(`✅ Found ${posts.length} published blog posts`);
  });

  it("should fetch a blog post by slug", async () => {
    // Use the actual slug from the seeded database
    const post = await db.getBlogPostBySlug("shadow-work-embracing-dim-light");
    expect(post).toBeDefined();
    expect(post?.title).toBe("Shadow Work: Embracing the Dim Light Within");
    expect(post?.slug).toBe("shadow-work-embracing-dim-light");
    
    console.log(`✅ Found blog post: ${post?.title}`);
  });
});

describe("Newsletter Subscriber Queries", () => {
  it("should fetch a subscriber by email", async () => {
    const subscriber = await db.getSubscriberByEmail("mindful@example.com");
    expect(subscriber).toBeDefined();
    expect(subscriber?.email).toBe("mindful@example.com");
    expect(subscriber?.name).toBe("Alex Chen");
    
    console.log(`✅ Found subscriber: ${subscriber?.name} (${subscriber?.email})`);
  });
});

describe("Order Queries", () => {
  it("should fetch all orders", async () => {
    // getAllOrders returns { orders, total, page, totalPages } not a plain array
    const result = await db.getAllOrders();
    expect(result).toBeDefined();
    expect(Array.isArray(result.orders)).toBe(true);
    expect(typeof result.total).toBe("number");
    expect(typeof result.page).toBe("number");
    expect(typeof result.totalPages).toBe("number");
    
    console.log(`✅ Found ${result.total} orders (page ${result.page} of ${result.totalPages})`);
  });

  it("should fetch an order by order number", async () => {
    const order = await db.getOrderByNumber("VST48-001");
    expect(order).toBeDefined();
    expect(order?.orderNumber).toBe("VST48-001");
    expect(order?.customerName).toBe("Sample Customer");
    expect(order?.status).toBe("delivered");
    
    console.log(`✅ Found order: ${order?.orderNumber} - ${order?.customerName} (${order?.status})`);
  });
});
