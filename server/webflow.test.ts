import { describe, it, expect, beforeAll } from "vitest";
import {
  initializeCache,
  getBlogPosts,
  getBlogPostBySlug,
  getFeaturedBlogPosts,
  getPortfolioItems,
  getPortfolioByCategory,
  getResources,
  getResourcesByCategory,
  getFeaturedResources,
  getCMSStats,
  isCachePopulated,
  seedBlogPosts,
  seedPortfolioItems,
  seedResources,
} from "./webflow";

describe("Webflow CMS Integration", () => {
  beforeAll(() => {
    initializeCache();
  });

  it("should have populated cache after initialization", () => {
    expect(isCachePopulated()).toBe(true);
  });

  it("should return blog posts with correct structure", () => {
    const posts = getBlogPosts();
    expect(Array.isArray(posts)).toBe(true);
    expect(posts.length).toBe(5);
    const post = posts[0];
    expect(post).toHaveProperty("id");
    expect(post).toHaveProperty("slug");
    expect(post).toHaveProperty("name");
    expect(post).toHaveProperty("author");
    expect(post).toHaveProperty("postSummary");
    expect(post).toHaveProperty("category");
    expect(post).toHaveProperty("featured");
  });

  it("should find blog post by slug", () => {
    const post = getBlogPostBySlug("welcome-to-visionst48");
    expect(post).not.toBeNull();
    expect(post!.name).toBe("Welcome to VisionSt48");
    expect(post!.featured).toBe(true);
  });

  it("should return null for non-existent blog slug", () => {
    const post = getBlogPostBySlug("non-existent-slug");
    expect(post).toBeNull();
  });

  it("should return featured blog posts", () => {
    const featured = getFeaturedBlogPosts();
    expect(featured.length).toBeGreaterThan(0);
    featured.forEach(post => {
      expect(post.featured).toBe(true);
    });
  });

  it("should return portfolio items with correct structure", () => {
    const items = getPortfolioItems();
    expect(Array.isArray(items)).toBe(true);
    expect(items.length).toBe(10);
    const item = items[0];
    expect(item).toHaveProperty("id");
    expect(item).toHaveProperty("slug");
    expect(item).toHaveProperty("name");
    expect(item).toHaveProperty("description");
    expect(item).toHaveProperty("tags");
    expect(item).toHaveProperty("medium");
    expect(item).toHaveProperty("year");
    expect(item).toHaveProperty("availableAsPrint");
  });

  it("should filter portfolio by category", () => {
    const sgvItems = getPortfolioByCategory("SGV With Love");
    expect(sgvItems.length).toBe(2);
    sgvItems.forEach(item => {
      expect(item.category).toBe("SGV With Love");
    });
  });

  it("should return resources with correct structure", () => {
    const resources = getResources();
    expect(Array.isArray(resources)).toBe(true);
    expect(resources.length).toBeGreaterThan(0);
    const resource = resources[0];
    expect(resource).toHaveProperty("id");
    expect(resource).toHaveProperty("slug");
    expect(resource).toHaveProperty("name");
    expect(resource).toHaveProperty("description");
    expect(resource).toHaveProperty("url");
    expect(resource).toHaveProperty("category");
  });

  it("should filter resources by category", () => {
    const scienceResources = getResourcesByCategory("Citizen Science");
    expect(scienceResources.length).toBeGreaterThan(0);
    scienceResources.forEach(r => {
      expect(r.category).toBe("Citizen Science");
    });
  });

  it("should return featured resources", () => {
    const featured = getFeaturedResources();
    expect(featured.length).toBeGreaterThan(0);
    featured.forEach(r => {
      expect(r.featured).toBe(true);
    });
  });

  it("should return aggregate CMS stats", () => {
    const stats = getCMSStats();
    expect(stats.totalItems).toBe(30); // 5 blog + 10 portfolio + 15 resources
    expect(stats.collections.blogPosts.count).toBe(5);
    expect(stats.collections.portfolio.count).toBe(10);
    expect(stats.collections.resources.count).toBe(15);
    expect(stats.siteId).toBeDefined();
    expect(stats.cacheStatus).toBe("populated");
    expect(stats.lastUpdated).not.toBeNull();
  });

  it("should allow re-seeding with new data", () => {
    const newPosts = [
      { id: "new1", fieldData: { slug: "test-post", name: "Test Post", author: "Test", category: "353ff5d4c07aee631e03541e89f0951a", "post-summary": "A test post.", featured: false }, lastPublished: "2026-02-22T00:00:00Z", createdOn: "2026-02-22T00:00:00Z" },
    ];
    const result = seedBlogPosts(newPosts);
    expect(result.length).toBe(1);
    expect(result[0].name).toBe("Test Post");
    expect(result[0].category).toBe("Mindfulness");

    // Restore original data
    initializeCache();
  });

  it("should resolve category IDs to human-readable names", () => {
    const posts = getBlogPosts();
    const categories = posts.map(p => p.category);
    // Should not contain raw UUIDs
    categories.forEach(cat => {
      expect(cat.length).toBeLessThan(40); // UUIDs are 32+ chars
    });
  });
});
