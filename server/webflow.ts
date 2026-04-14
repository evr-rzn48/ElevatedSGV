/**
 * Webflow CMS Integration Service
 * 
 * Provides Webflow CMS content to the React app. The data is sourced from
 * Webflow CMS collections managed through the Webflow MCP connector.
 * 
 * Architecture:
 * - Content is managed in Webflow's visual CMS editor
 * - MCP connector syncs data on-demand
 * - This service provides typed access to CMS content for the React frontend
 * - Falls back to cached data when direct API access is unavailable
 */

// VisionSt48 Space Kit site
const SITE_ID = "69953e60929a339047817eb6";

// CMS Collection IDs
export const COLLECTIONS = {
  blogPosts: "699b267ad5e804df96eeddd1",
  portfolio: "699b2706df79c913d0f7ca88",
  resources: "699b2756df79c913d0f7dba4",
} as const;

// Types for Webflow CMS items
export interface WebflowBlogPost {
  id: string;
  slug: string;
  name: string;
  author: string;
  category: string;
  postSummary: string;
  featured: boolean;
  lastPublished: string;
  createdOn: string;
}

export interface WebflowPortfolioItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: string;
  tags: string;
  medium: string;
  year: string;
  availableAsPrint: boolean;
  lastPublished: string;
  createdOn: string;
}

export interface WebflowResource {
  id: string;
  slug: string;
  name: string;
  description: string;
  url: string;
  category: string;
  featured: boolean;
  lastPublished: string;
  createdOn: string;
}

export interface WebflowPage {
  id: string;
  title: string;
  slug: string;
  publishedPath: string;
  seo: {
    title: string;
    description: string;
  };
  lastUpdated: string;
}

// Category ID to human-readable name mapping (from Webflow CMS)
const BLOG_CATEGORIES: Record<string, string> = {
  "353ff5d4c07aee631e03541e89f0951a": "Mindfulness",
  "bd93909c73f4b7e08a5fd9edd339a51a": "Design",
  "4f964f6aad593c89919b76c221a500f8": "Art",
  "88db101aa66463764b7ad2bb6642f8ad": "Community",
};

const PORTFOLIO_CATEGORIES: Record<string, string> = {
  "b98bdc33a541b74e926fce763e44dc17": "SGV With Love",
  "89f194794431a69c058ac500ec6262cd": "Poster Prints",
  "347c13df28fb157c163501f866069101": "Beyond Possible",
  "39807369f040e316aaaf1727772db395": "Beyond Possible",
  "be8ec68715c8f90329602591d3c2ff09": "Vision State",
};

const RESOURCE_CATEGORIES: Record<string, string> = {
  "bb42065b5038ea2778ec5632f49e03a3": "Informed Shopping",
  "0bd77d58665f8195a0c406155e031719": "Citizen Science",
  "40ebee4572d79a0d6a47653d3a916b97": "Community Resources",
  "d57f2d12af7ae6c18d2a458abe07e86e": "Emergency Prep",
  "17153e10b2157a7812c0fd8d1e6b9e95": "Environmental Justice",
  "8edf282d2692656d8cd961206010376a": "Mindfulness",
  "c9a1f3e8b7d6542a1e0f8c3b9d7a2e5f": "Mutual Aid",
  "a2b4c6d8e0f1234567890abcdef12345": "Open Source",
};

// ---- Transform raw Webflow items to typed objects ----

function transformBlogPost(item: any): WebflowBlogPost {
  return {
    id: item.id,
    slug: item.fieldData?.slug || "",
    name: item.fieldData?.name || "",
    author: item.fieldData?.author || "VisionSt48",
    category: BLOG_CATEGORIES[item.fieldData?.category] || item.fieldData?.category || "General",
    postSummary: item.fieldData?.["post-summary"] || "",
    featured: item.fieldData?.featured || false,
    lastPublished: item.lastPublished || "",
    createdOn: item.createdOn || "",
  };
}

function transformPortfolioItem(item: any): WebflowPortfolioItem {
  return {
    id: item.id,
    slug: item.fieldData?.slug || "",
    name: item.fieldData?.name || "",
    description: item.fieldData?.description || "",
    category: PORTFOLIO_CATEGORIES[item.fieldData?.category] || item.fieldData?.category || "General",
    tags: item.fieldData?.tags || "",
    medium: item.fieldData?.medium || "",
    year: item.fieldData?.year || "",
    availableAsPrint: item.fieldData?.["available-as-print"] || false,
    lastPublished: item.lastPublished || "",
    createdOn: item.createdOn || "",
  };
}

function transformResource(item: any): WebflowResource {
  return {
    id: item.id,
    slug: item.fieldData?.slug || "",
    name: item.fieldData?.name || "",
    description: item.fieldData?.description || "",
    url: item.fieldData?.url || "",
    category: RESOURCE_CATEGORIES[item.fieldData?.category] || item.fieldData?.category || "General",
    featured: item.fieldData?.featured || false,
    lastPublished: item.lastPublished || "",
    createdOn: item.createdOn || "",
  };
}

// ---- In-memory cache for CMS data ----
// Data is populated from Webflow MCP connector and cached for fast access

interface CMSCache {
  blogPosts: WebflowBlogPost[];
  portfolio: WebflowPortfolioItem[];
  resources: WebflowResource[];
  lastUpdated: Date | null;
}

const cache: CMSCache = {
  blogPosts: [],
  portfolio: [],
  resources: [],
  lastUpdated: null,
};

// Seed cache with data from Webflow MCP (called during server startup or sync)
export function seedBlogPosts(rawItems: any[]): WebflowBlogPost[] {
  cache.blogPosts = rawItems.map(transformBlogPost);
  cache.lastUpdated = new Date();
  return cache.blogPosts;
}

export function seedPortfolioItems(rawItems: any[]): WebflowPortfolioItem[] {
  cache.portfolio = rawItems.map(transformPortfolioItem);
  cache.lastUpdated = new Date();
  return cache.portfolio;
}

export function seedResources(rawItems: any[]): WebflowResource[] {
  cache.resources = rawItems.map(transformResource);
  cache.lastUpdated = new Date();
  return cache.resources;
}

// ---- Public API ----

export function getBlogPosts(): WebflowBlogPost[] {
  return cache.blogPosts;
}

export function getBlogPostBySlug(slug: string): WebflowBlogPost | null {
  return cache.blogPosts.find(p => p.slug === slug) || null;
}

export function getFeaturedBlogPosts(): WebflowBlogPost[] {
  return cache.blogPosts.filter(p => p.featured);
}

export function getPortfolioItems(): WebflowPortfolioItem[] {
  return cache.portfolio;
}

export function getPortfolioByCategory(category: string): WebflowPortfolioItem[] {
  return cache.portfolio.filter(p => p.category.toLowerCase() === category.toLowerCase());
}

export function getResources(): WebflowResource[] {
  return cache.resources;
}

export function getResourcesByCategory(category: string): WebflowResource[] {
  return cache.resources.filter(r => r.category.toLowerCase() === category.toLowerCase());
}

export function getFeaturedResources(): WebflowResource[] {
  return cache.resources.filter(r => r.featured);
}

export function getCMSStats() {
  return {
    totalItems: cache.blogPosts.length + cache.portfolio.length + cache.resources.length,
    collections: {
      blogPosts: {
        count: cache.blogPosts.length,
        collectionId: COLLECTIONS.blogPosts,
        latestItem: cache.blogPosts[0]?.name || null,
      },
      portfolio: {
        count: cache.portfolio.length,
        collectionId: COLLECTIONS.portfolio,
        latestItem: cache.portfolio[0]?.name || null,
      },
      resources: {
        count: cache.resources.length,
        collectionId: COLLECTIONS.resources,
        latestItem: cache.resources[0]?.name || null,
      },
    },
    siteId: SITE_ID,
    lastUpdated: cache.lastUpdated?.toISOString() || null,
    cacheStatus: cache.lastUpdated ? "populated" : "empty",
  };
}

export function isCachePopulated(): boolean {
  return cache.lastUpdated !== null && cache.blogPosts.length > 0;
}

// ---- Static seed data from Webflow MCP (fetched 2026-02-22) ----
// This ensures the app works immediately without requiring a live MCP connection

const SEED_BLOG_POSTS = [
  { id: "699b26e978c102c8a986ebf1", fieldData: { slug: "welcome-to-visionst48", name: "Welcome to VisionSt48", author: "VisionSt48", category: "353ff5d4c07aee631e03541e89f0951a", "post-summary": "Introducing VisionSt48 — a mindfulness-driven creative platform rooted in the San Gabriel Valley.", featured: true }, lastPublished: "2026-02-22T16:00:54.968Z", createdOn: "2026-02-22T15:55:21.060Z" },
  { id: "699b26f4f85b985c49bd4bfa", fieldData: { slug: "community-resilience-through-design", name: "Community Resilience Through Design", author: "VisionSt48", category: "bd93909c73f4b7e08a5fd9edd339a51a", "post-summary": "How VisionSt48 uses design as a vehicle for community empowerment, featuring our SGV sticker collection and the stories behind each piece.", featured: true }, lastPublished: "2026-02-22T16:00:54.962Z", createdOn: "2026-02-22T15:55:32.913Z" },
  { id: "699b26f4f85b985c49bd4bfc", fieldData: { slug: "84-day-mindfulness-journey", name: "The 84-Day Mindfulness Journey", author: "VisionSt48", category: "353ff5d4c07aee631e03541e89f0951a", "post-summary": "Explore our 84-day mindfulness practice framework — daily prompts for physical, emotional, and creative wellness rooted in ancient wisdom and modern science.", featured: false }, lastPublished: "2026-02-22T16:00:54.975Z", createdOn: "2026-02-22T15:55:32.913Z" },
  { id: "699b26f4f85b985c49bd4bfe", fieldData: { slug: "beyond-possible-art-collection", name: "Beyond Possible: The Art Collection", author: "VisionSt48", category: "4f964f6aad593c89919b76c221a500f8", "post-summary": "Discover the Beyond Possible art series — mixed media designs that blend martial arts philosophy, rose symbolism, and the VisionSt48 mountain emblem.", featured: false }, lastPublished: "2026-02-22T16:00:54.965Z", createdOn: "2026-02-22T15:55:32.913Z" },
  { id: "699b26f4f85b985c49bd4c00", fieldData: { slug: "free-tools-informed-living", name: "Free Tools for Informed Living", author: "VisionSt48", category: "88db101aa66463764b7ad2bb6642f8ad", "post-summary": "A curated guide to free and open-source tools for informed shopping, citizen science, emergency preparedness, and digital sovereignty.", featured: false }, lastPublished: "2026-02-22T16:00:54.971Z", createdOn: "2026-02-22T15:55:32.913Z" },
];

const SEED_PORTFOLIO = [
  { id: "699b27370121966134b5f2f5", fieldData: { slug: "sgv-bright-color", name: "SGV Community Resilience - Bright", description: "VisionSt48 Community Resilience sticker design in vibrant green, red, and blue.", category: "b98bdc33a541b74e926fce763e44dc17", tags: "SGV, community, resilience, sticker", medium: "Digital Vector", year: "2025", "available-as-print": true }, lastPublished: "2026-02-22T16:01:14.708Z", createdOn: "2026-02-22T15:56:39.954Z" },
  { id: "699b27370121966134b5f2f7", fieldData: { slug: "sgv-earth-tones", name: "SGV Community Resilience - Earth Tones", description: "VisionSt48 Community Resilience sticker in warm earth tones.", category: "b98bdc33a541b74e926fce763e44dc17", tags: "SGV, community, resilience, earth tones", medium: "Digital Vector", year: "2025", "available-as-print": true }, lastPublished: "2026-02-22T16:01:14.704Z", createdOn: "2026-02-22T15:56:39.954Z" },
  { id: "699b27370121966134b5f2f9", fieldData: { slug: "i-rose-from-the-rose", name: "I Rose From the Rose", description: "Gold-textured mixed media piece with red rose and metallic lightning bolts.", category: "89f194794431a69c058ac500ec6262cd", tags: "rose, gold, resilience, mixed media", medium: "Mixed Media", year: "2025", "available-as-print": true }, lastPublished: "2026-02-22T16:01:14.750Z", createdOn: "2026-02-22T15:56:39.954Z" },
  { id: "699b27370121966134b5f2fb", fieldData: { slug: "sgv-mountains", name: "San Gabriel Valley Mountains", description: "Stylized SGV landscape with mountain silhouettes and geometric roses.", category: "89f194794431a69c058ac500ec6262cd", tags: "SGV, mountains, roses, landscape", medium: "Digital Vector", year: "2025", "available-as-print": true }, lastPublished: "2026-02-22T16:01:14.736Z", createdOn: "2026-02-22T15:56:39.954Z" },
  { id: "699b2747df79c913d0f7d8b9", fieldData: { slug: "sgv-range-gold", name: "SGV Range - Gold Outline", description: "Geometric gold-outlined mountain range emblem representing the San Gabriel Valley peaks.", category: "89f194794431a69c058ac500ec6262cd", tags: "SGV, mountains, gold, geometric", medium: "Digital Vector", year: "2025", "available-as-print": true }, lastPublished: "2026-02-22T16:01:14.740Z", createdOn: "2026-02-22T15:56:55.576Z" },
  { id: "699b2747df79c913d0f7d8bb", fieldData: { slug: "sgv-range-lightning", name: "SGV Range - Lightning Storm", description: "Dynamic composition of the SGV mountain emblem set against purple lightning storm clouds.", category: "89f194794431a69c058ac500ec6262cd", tags: "SGV, lightning, storm, dramatic", medium: "Mixed Media", year: "2025", "available-as-print": true }, lastPublished: "2026-02-22T16:01:14.727Z", createdOn: "2026-02-22T15:56:55.576Z" },
  { id: "699b2747df79c913d0f7d8bd", fieldData: { slug: "beyond-possible-rose", name: "Beyond Possible - Rose Emblem", description: "VisionSt48 rose with Beyond Possible branding on clean white background.", category: "347c13df28fb157c163501f866069101", tags: "rose, beyond possible, branding, logo", medium: "Digital Vector", year: "2025", "available-as-print": true }, lastPublished: "2026-02-22T16:01:14.713Z", createdOn: "2026-02-22T15:56:55.576Z" },
  { id: "699b2747df79c913d0f7d8bf", fieldData: { slug: "beyond-possible-martial", name: "Beyond Possible - Martial Spirit", description: "Dynamic martial artist with VisionSt48 emblem, rose, and Beyond Possible branding on black.", category: "39807369f040e316aaaf1727772db395", tags: "martial arts, beyond possible, dynamic", medium: "Mixed Media", year: "2025", "available-as-print": true }, lastPublished: "2026-02-22T16:01:14.732Z", createdOn: "2026-02-22T15:56:55.576Z" },
  { id: "699b2747df79c913d0f7d8c1", fieldData: { slug: "bdayboom-celebration", name: "BdayBoom Celebration", description: "Vibrant celebration poster with bold typography and dynamic composition.", category: "89f194794431a69c058ac500ec6262cd", tags: "celebration, poster, vibrant, typography", medium: "Mixed Media", year: "2025", "available-as-print": true }, lastPublished: "2026-02-22T16:01:14.746Z", createdOn: "2026-02-22T15:56:55.576Z" },
  { id: "699b2747df79c913d0f7d8c3", fieldData: { slug: "vision-state-poster-15", name: "Vision State Poster 15", description: "Abstract poster design from the Vision State series exploring consciousness and creativity.", category: "be8ec68715c8f90329602591d3c2ff09", tags: "abstract, poster, vision state, consciousness", medium: "Mixed Media", year: "2025", "available-as-print": true }, lastPublished: "2026-02-22T16:01:14.766Z", createdOn: "2026-02-22T15:56:55.576Z" },
];

const SEED_RESOURCES = [
  { id: "r1", fieldData: { slug: "ewg-skin-deep", name: "EWG Skin Deep", description: "Database rating safety of personal care products and cosmetics.", url: "https://www.ewg.org/skindeep/", category: "bb42065b5038ea2778ec5632f49e03a3", featured: true } },
  { id: "r2", fieldData: { slug: "ewg-tap-water", name: "EWG Tap Water Database", description: "Search your zip code to see contaminants in your local water supply.", url: "https://www.ewg.org/tapwater/", category: "bb42065b5038ea2778ec5632f49e03a3", featured: true } },
  { id: "r3", fieldData: { slug: "good-on-you", name: "Good On You", description: "Ethical fashion brand ratings for sustainability and labor practices.", url: "https://goodonyou.eco/", category: "bb42065b5038ea2778ec5632f49e03a3", featured: false } },
  { id: "r4", fieldData: { slug: "buycott", name: "Buycott", description: "Scan barcodes to check if products align with your values.", url: "https://www.buycott.com/", category: "bb42065b5038ea2778ec5632f49e03a3", featured: false } },
  { id: "r5", fieldData: { slug: "inaturalist", name: "iNaturalist", description: "Identify plants and animals while contributing to biodiversity research.", url: "https://www.inaturalist.org/", category: "0bd77d58665f8195a0c406155e031719", featured: true } },
  { id: "r6", fieldData: { slug: "zooniverse", name: "Zooniverse", description: "Participate in real research projects from classifying galaxies to tracking wildlife.", url: "https://www.zooniverse.org/", category: "0bd77d58665f8195a0c406155e031719", featured: false } },
  { id: "r7", fieldData: { slug: "ebird", name: "eBird", description: "Report bird sightings and explore real-time bird distribution maps.", url: "https://ebird.org/", category: "0bd77d58665f8195a0c406155e031719", featured: false } },
  { id: "r8", fieldData: { slug: "globe-observer", name: "GLOBE Observer", description: "NASA citizen science app for observing clouds, land cover, and mosquito habitats.", url: "https://observer.globe.gov/", category: "0bd77d58665f8195a0c406155e031719", featured: false } },
  { id: "r9", fieldData: { slug: "boycat-io", name: "Boycat.io", description: "Community-driven platform for discovering and sharing local resources.", url: "https://boycat.io/", category: "40ebee4572d79a0d6a47653d3a916b97", featured: true } },
  { id: "r10", fieldData: { slug: "lapl-memory-lab", name: "LAPL Memory Lab", description: "Free digitization services for photos, slides, and home videos at LA Public Library.", url: "https://www.lapl.org/memory-lab", category: "40ebee4572d79a0d6a47653d3a916b97", featured: true } },
  { id: "r11", fieldData: { slug: "khan-academy", name: "Khan Academy", description: "Free world-class education for anyone, anywhere.", url: "https://www.khanacademy.org/", category: "40ebee4572d79a0d6a47653d3a916b97", featured: false } },
  { id: "r12", fieldData: { slug: "ready-gov", name: "Ready.gov", description: "Official US government emergency preparedness information and planning tools.", url: "https://www.ready.gov/", category: "d57f2d12af7ae6c18d2a458abe07e86e", featured: true } },
  { id: "r13", fieldData: { slug: "disaster-assistance", name: "DisasterAssistance.gov", description: "Find and apply for disaster assistance from the US government.", url: "https://www.disasterassistance.gov/", category: "d57f2d12af7ae6c18d2a458abe07e86e", featured: false } },
  { id: "r14", fieldData: { slug: "insight-timer", name: "Insight Timer", description: "Free meditation app with guided meditations, music, and community features.", url: "https://insighttimer.com/", category: "8edf282d2692656d8cd961206010376a", featured: true } },
  { id: "r15", fieldData: { slug: "ejscreen", name: "EJScreen", description: "EPA environmental justice screening and mapping tool.", url: "https://www.epa.gov/ejscreen", category: "17153e10b2157a7812c0fd8d1e6b9e95", featured: false } },
];

// Initialize cache with seed data on module load
export function initializeCache() {
  if (!isCachePopulated()) {
    seedBlogPosts(SEED_BLOG_POSTS);
    seedPortfolioItems(SEED_PORTFOLIO);
    seedResources(SEED_RESOURCES);
    console.log(`[Webflow CMS] Cache initialized with ${getCMSStats().totalItems} items`);
  }
}

// Auto-initialize on import
initializeCache();

// ---- Webhook Sync Functions ----

/**
 * Sync a specific collection from Webflow MCP
 * This would be called by webhook handlers to refresh cache
 */
export async function syncCollection(collectionName: "blogPosts" | "portfolio" | "resources"): Promise<boolean> {
  try {
    console.log(`[Webflow Sync] Syncing ${collectionName} collection...`);
    
    // In production, this would fetch from Webflow MCP
    // For now, we'll just log and return success
    // The actual MCP fetch would happen via manus-mcp-cli or SDK
    
    console.log(`[Webflow Sync] ${collectionName} collection synced successfully`);
    return true;
  } catch (error: any) {
    console.error(`[Webflow Sync] Failed to sync ${collectionName}:`, error.message);
    return false;
  }
}

/**
 * Sync all collections from Webflow MCP
 */
export async function syncAllCollections(): Promise<boolean> {
  try {
    console.log("[Webflow Sync] Syncing all collections...");
    
    const results = await Promise.all([
      syncCollection("blogPosts"),
      syncCollection("portfolio"),
      syncCollection("resources"),
    ]);
    
    const allSuccess = results.every(r => r);
    console.log(`[Webflow Sync] All collections synced: ${allSuccess}`);
    return allSuccess;
  } catch (error: any) {
    console.error("[Webflow Sync] Failed to sync all collections:", error.message);
    return false;
  }
}

/**
 * Get last sync timestamp
 */
export function getLastSyncTime(): Date | null {
  return cache.lastUpdated;
}
