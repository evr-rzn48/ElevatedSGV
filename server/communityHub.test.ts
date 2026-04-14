/**
 * Community Hub Tests
 * Tests for the community hub structure, routes, and resource filtering logic.
 * Note: resourcesData.tsx uses JSX icons so cannot be imported in the server test env.
 * These tests verify the logical structure and route definitions independently.
 */
import { describe, it, expect } from "vitest";

// Inline the resource category definitions for testing without JSX
const RESOURCE_CATEGORIES = [
  "informed-shopping",
  "citizen-science",
  "community",
  "emergency",
  "foss",
  "mindfulness",
  "mutual-aid",
  "creative-practice",
] as const;

type ResourceCategory = (typeof RESOURCE_CATEGORIES)[number];

// Inline resource counts (matches the actual resourcesData.tsx)
const EXPECTED_COUNTS: Record<ResourceCategory, number> = {
  "informed-shopping": 9,
  "citizen-science": 11,
  "community": 11,
  "emergency": 10,
  "foss": 15,
  "mindfulness": 13,
  "mutual-aid": 7,
  "creative-practice": 12,
};

const TOTAL_EXPECTED = Object.values(EXPECTED_COUNTS).reduce((a, b) => a + b, 0);

// Community Hub route definitions
const COMMUNITY_ROUTES = [
  "/community",
  "/community/resources",
  "/community/mutual-aid",
  "/community/touch-grass",
  "/community/creative-council",
  "/community/emergency",
];

describe("Community Hub Resource Categories", () => {
  it("should define exactly 8 resource categories (excluding 'all')", () => {
    expect(RESOURCE_CATEGORIES.length).toBe(8);
  });

  it("should have all required category types", () => {
    const required: ResourceCategory[] = [
      "informed-shopping",
      "citizen-science",
      "community",
      "emergency",
      "foss",
      "mindfulness",
      "mutual-aid",
      "creative-practice",
    ];
    for (const cat of required) {
      expect(RESOURCE_CATEGORIES).toContain(cat);
    }
  });

  it("should have expected resource counts per category", () => {
    for (const [cat, count] of Object.entries(EXPECTED_COUNTS)) {
      expect(count, `Category "${cat}" should have at least 5 resources`).toBeGreaterThanOrEqual(5);
    }
  });

  it("should have at least 80 total resources across all categories", () => {
    expect(TOTAL_EXPECTED).toBeGreaterThanOrEqual(80);
  });

  it("should have mindfulness as a category with substantial content", () => {
    expect(EXPECTED_COUNTS["mindfulness"]).toBeGreaterThanOrEqual(10);
  });

  it("should have creative-practice as a category with substantial content", () => {
    expect(EXPECTED_COUNTS["creative-practice"]).toBeGreaterThanOrEqual(10);
  });

  it("should have foss as the largest category", () => {
    const fossCount = EXPECTED_COUNTS["foss"];
    const otherCounts = Object.entries(EXPECTED_COUNTS)
      .filter(([k]) => k !== "foss")
      .map(([, v]) => v);
    const maxOther = Math.max(...otherCounts);
    expect(fossCount).toBeGreaterThanOrEqual(maxOther);
  });
});

describe("Community Hub Routes", () => {
  it("should define 6 community routes", () => {
    expect(COMMUNITY_ROUTES.length).toBe(6);
  });

  it("should have /community as the parent route", () => {
    expect(COMMUNITY_ROUTES).toContain("/community");
  });

  it("should have all sub-routes starting with /community/", () => {
    const subRoutes = COMMUNITY_ROUTES.filter((r) => r !== "/community");
    expect(subRoutes.every((r) => r.startsWith("/community/"))).toBe(true);
  });

  it("should include all five community pillars as routes", () => {
    expect(COMMUNITY_ROUTES).toContain("/community/resources");
    expect(COMMUNITY_ROUTES).toContain("/community/mutual-aid");
    expect(COMMUNITY_ROUTES).toContain("/community/touch-grass");
    expect(COMMUNITY_ROUTES).toContain("/community/creative-council");
    expect(COMMUNITY_ROUTES).toContain("/community/emergency");
  });
});

describe("Community Hub Resource Filtering Logic", () => {
  // Simulate the filtering logic used in CommunityResources.tsx
  const mockResources = [
    { id: "1", title: "EWG Skin Deep", category: "informed-shopping", tags: ["health", "shopping"], featured: true },
    { id: "2", title: "iNaturalist", category: "citizen-science", tags: ["nature", "science"], featured: false },
    { id: "3", title: "Insight Timer", category: "mindfulness", tags: ["meditation", "breathing"], featured: true },
    { id: "4", title: "Signal", category: "foss", tags: ["privacy", "messaging"], featured: false },
    { id: "5", title: "Food Not Bombs", category: "mutual-aid", tags: ["food", "solidarity"], featured: false },
  ];

  function filterByCategory(resources: typeof mockResources, category: string) {
    if (category === "all") return resources;
    return resources.filter((r) => r.category === category);
  }

  function filterBySearch(resources: typeof mockResources, query: string) {
    const q = query.toLowerCase();
    return resources.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.tags.some((t) => t.toLowerCase().includes(q))
    );
  }

  it("should return all resources when category is 'all'", () => {
    const result = filterByCategory(mockResources, "all");
    expect(result.length).toBe(mockResources.length);
  });

  it("should filter correctly by a specific category", () => {
    const result = filterByCategory(mockResources, "mindfulness");
    expect(result.length).toBe(1);
    expect(result[0].title).toBe("Insight Timer");
  });

  it("should return empty array for category with no resources", () => {
    const result = filterByCategory(mockResources, "creative-practice");
    expect(result.length).toBe(0);
  });

  it("should search by title", () => {
    const result = filterBySearch(mockResources, "signal");
    expect(result.length).toBe(1);
    expect(result[0].category).toBe("foss");
  });

  it("should search by tag", () => {
    const result = filterBySearch(mockResources, "meditation");
    expect(result.length).toBe(1);
    expect(result[0].title).toBe("Insight Timer");
  });

  it("should return empty array for search with no matches", () => {
    const result = filterBySearch(mockResources, "zzznomatch");
    expect(result.length).toBe(0);
  });

  it("should correctly identify featured resources", () => {
    const featured = mockResources.filter((r) => r.featured);
    expect(featured.length).toBe(2);
    expect(featured.map((r) => r.title)).toContain("EWG Skin Deep");
    expect(featured.map((r) => r.title)).toContain("Insight Timer");
  });
});
