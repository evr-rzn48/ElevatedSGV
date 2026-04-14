/**
 * Tests for Resource Library deep-link URL parsing logic.
 * These tests validate the URL query param parsing rules used in CommunityResourcesHome.
 */
import { describe, it, expect } from "vitest";

// ── Helpers mirroring the component logic ────────────────────────────────────

type Tab = "community" | "resources";
type ResourceCategory =
  | "all"
  | "citizen-science"
  | "foss"
  | "informed-shopping"
  | "community"
  | "mindfulness"
  | "mutual-aid"
  | "creative-practice"
  | "emergency";

function parseTabFromSearch(searchString: string): Tab {
  const params = new URLSearchParams(searchString);
  return params.get("tab") === "community" ? "community" : "resources";
}

function parseCategoryFromSearch(searchString: string): ResourceCategory {
  const params = new URLSearchParams(searchString);
  return (params.get("category") as ResourceCategory) || "all";
}

function buildUrl(tab: Tab, category: ResourceCategory): string {
  const params = new URLSearchParams();
  if (tab !== "resources") params.set("tab", tab);
  if (category !== "all") params.set("category", category);
  const qs = params.toString();
  return qs ? `/?${qs}` : "/";
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe("Deep-link URL parsing", () => {
  describe("parseTabFromSearch", () => {
    it("defaults to resources tab when no query param", () => {
      expect(parseTabFromSearch("")).toBe("resources");
    });

    it("returns community when tab=community", () => {
      expect(parseTabFromSearch("tab=community")).toBe("community");
    });

    it("returns resources when tab=resources", () => {
      expect(parseTabFromSearch("tab=resources")).toBe("resources");
    });

    it("returns resources for unknown tab values", () => {
      expect(parseTabFromSearch("tab=unknown")).toBe("resources");
    });

    it("parses tab alongside category param", () => {
      expect(parseTabFromSearch("tab=community&category=emergency")).toBe("community");
    });
  });

  describe("parseCategoryFromSearch", () => {
    it("defaults to all when no category param", () => {
      expect(parseCategoryFromSearch("")).toBe("all");
    });

    it("returns the specified category", () => {
      expect(parseCategoryFromSearch("category=emergency")).toBe("emergency");
      expect(parseCategoryFromSearch("category=foss")).toBe("foss");
      expect(parseCategoryFromSearch("category=mindfulness")).toBe("mindfulness");
      expect(parseCategoryFromSearch("category=citizen-science")).toBe("citizen-science");
      expect(parseCategoryFromSearch("category=informed-shopping")).toBe("informed-shopping");
      expect(parseCategoryFromSearch("category=mutual-aid")).toBe("mutual-aid");
      expect(parseCategoryFromSearch("category=creative-practice")).toBe("creative-practice");
    });

    it("parses category alongside tab param", () => {
      expect(parseCategoryFromSearch("tab=resources&category=foss")).toBe("foss");
    });
  });

  describe("buildUrl", () => {
    it("returns / for default state (resources tab, all category)", () => {
      expect(buildUrl("resources", "all")).toBe("/");
    });

    it("includes tab=community when community tab is active", () => {
      expect(buildUrl("community", "all")).toBe("/?tab=community");
    });

    it("includes category param when a specific category is selected", () => {
      expect(buildUrl("resources", "emergency")).toBe("/?category=emergency");
    });

    it("includes both tab and category when community tab with category (edge case)", () => {
      // community tab doesn't normally have a category but the function handles it
      expect(buildUrl("community", "foss")).toBe("/?tab=community&category=foss");
    });

    it("omits tab param for resources (it is the default)", () => {
      const url = buildUrl("resources", "citizen-science");
      expect(url).not.toContain("tab=");
      expect(url).toContain("category=citizen-science");
    });

    it("produces round-trip consistent URLs", () => {
      const tab: Tab = "resources";
      const category: ResourceCategory = "mindfulness";
      const url = buildUrl(tab, category);
      const qs = url.includes("?") ? url.split("?")[1] : "";
      expect(parseTabFromSearch(qs)).toBe(tab);
      expect(parseCategoryFromSearch(qs)).toBe(category);
    });
  });

  describe("Shareable URL examples", () => {
    const examples: Array<{ url: string; expectedTab: Tab; expectedCategory: ResourceCategory }> = [
      { url: "/", expectedTab: "resources", expectedCategory: "all" },
      { url: "/?tab=community", expectedTab: "community", expectedCategory: "all" },
      { url: "/?category=emergency", expectedTab: "resources", expectedCategory: "emergency" },
      { url: "/?category=foss", expectedTab: "resources", expectedCategory: "foss" },
      { url: "/?category=mindfulness", expectedTab: "resources", expectedCategory: "mindfulness" },
      { url: "/?category=mutual-aid", expectedTab: "resources", expectedCategory: "mutual-aid" },
      { url: "/?category=citizen-science", expectedTab: "resources", expectedCategory: "citizen-science" },
      { url: "/?category=informed-shopping", expectedTab: "resources", expectedCategory: "informed-shopping" },
      { url: "/?category=creative-practice", expectedTab: "resources", expectedCategory: "creative-practice" },
    ];

    examples.forEach(({ url, expectedTab, expectedCategory }) => {
      it(`parses "${url}" → tab=${expectedTab}, category=${expectedCategory}`, () => {
        const qs = url.includes("?") ? url.split("?")[1] : "";
        expect(parseTabFromSearch(qs)).toBe(expectedTab);
        expect(parseCategoryFromSearch(qs)).toBe(expectedCategory);
      });
    });
  });
});
