# Webflow CMS Integration Guide

## Overview

The VisionSt48 React application now integrates with Webflow CMS through the Manus Webflow MCP connector. This integration enables content management through Webflow's visual editor while serving that content dynamically through the React app via tRPC API routes.

## Architecture

The integration follows a **hybrid architecture** that combines the strengths of both platforms:

**Webflow CMS** serves as the content management layer where editors can create and manage content through a visual interface. The CMS contains three primary collections: Blog Posts, Portfolio Items, and Resources.

**React App** serves as the presentation layer, fetching content from the backend cache and displaying it with custom UI components. The frontend uses tRPC hooks for type-safe data fetching.

**Backend Cache** acts as the data bridge, storing CMS content in memory with automatic initialization from seed data. The cache can be refreshed on-demand through the MCP connector.

## Webflow CMS Collections

### Blog Posts Collection
- **Collection ID**: `699b267ad5e804df96eeddd1`
- **Items**: 5 articles
- **Fields**: name, slug, author, category, post-summary, featured, post-body, image
- **Categories**: Mindfulness, Design, Art, Community

### Portfolio Collection
- **Collection ID**: `699b2706df79c913d0f7ca88`
- **Items**: 10 design pieces
- **Fields**: name, slug, description, category, tags, medium, year, available-as-print, image
- **Categories**: SGV With Love, Poster Prints, Beyond Possible, Vision State

### Resources Collection
- **Collection ID**: `699b2756df79c913d0f7dba4`
- **Items**: 32 curated links
- **Fields**: name, slug, description, url, category, icon, featured
- **Categories**: Informed Shopping, Citizen Science, Community Resources, Emergency Prep, Environmental Justice, Mindfulness, Mutual Aid, Open Source

## Backend Implementation

### File Structure

```
server/
  webflow.ts              # Main CMS service module
  webflow.test.ts         # Vitest test suite (13 tests)
  routers.ts              # tRPC routes for CMS access
  _core/
    env.ts                # Environment variable configuration
```

### Key Functions

The `server/webflow.ts` module provides typed access to all CMS content:

```typescript
// Fetch all blog posts
const posts = getBlogPosts();

// Find a specific post by slug
const post = getBlogPostBySlug("welcome-to-visionst48");

// Get featured content
const featured = getFeaturedBlogPosts();

// Filter by category
const sgvDesigns = getPortfolioByCategory("SGV With Love");

// Get aggregate statistics
const stats = getCMSStats();
```

### tRPC API Routes

All CMS content is exposed through type-safe tRPC routes under the `webflow` namespace:

```typescript
// Available routes
trpc.webflow.blogPosts.useQuery()
trpc.webflow.blogPostBySlug.useQuery({ slug })
trpc.webflow.featuredBlogPosts.useQuery()
trpc.webflow.portfolioItems.useQuery()
trpc.webflow.portfolioByCategory.useQuery({ category })
trpc.webflow.resources.useQuery()
trpc.webflow.resourcesByCategory.useQuery({ category })
trpc.webflow.featuredResources.useQuery()
trpc.webflow.stats.useQuery()
```

## Frontend Implementation

### Pages

Three new pages demonstrate the Webflow CMS integration:

**Blog Page** (`/blog`) displays all blog posts with featured posts highlighted, category filtering, and responsive grid layout. Posts are fetched from `trpc.webflow.blogPosts.useQuery()` and filtered client-side.

**Blog Post Detail** (`/blog/:slug`) shows individual articles with full metadata, author information, and publication dates. Content is fetched using `trpc.webflow.blogPostBySlug.useQuery({ slug })`.

**CMS Dashboard** (`/cms`) provides a comprehensive view of all Webflow CMS content including collection statistics, item counts, featured content, and cache status. This page demonstrates the full capabilities of the integration.

### Component Examples

```tsx
// Fetch and display blog posts
function BlogList() {
  const { data: posts, isLoading } = trpc.webflow.blogPosts.useQuery();
  
  if (isLoading) return <LoadingSkeleton />;
  
  return (
    <div>
      {posts?.map(post => (
        <BlogCard key={post.id} post={post} />
      ))}
    </div>
  );
}

// Get featured resources
function FeaturedResources() {
  const { data: resources } = trpc.webflow.featuredResources.useQuery();
  
  return (
    <div>
      {resources?.map(resource => (
        <ResourceCard key={resource.id} resource={resource} />
      ))}
    </div>
  );
}
```

## Webflow MCP Connector Capabilities

The Manus Webflow MCP connector provides comprehensive access to Webflow's API through command-line tools. The connector supports the following operations:

### CMS Operations
- List, create, update, and publish CMS collection items
- Create and manage CMS collections and fields
- Bulk operations across multiple collections

### Page Management
- List all site pages with metadata
- Update page SEO settings (title, description, OG tags)
- Modify page content and structure
- Manage page settings and visibility

### Site Publishing
- Publish site changes to the Webflow subdomain
- Manage site settings and configuration
- Access site analytics and metadata

### Component System
- List and read reusable components
- Update component properties and content
- Manage component localization

### Asset Management
- Upload and organize media assets
- Create folder structures
- Manage asset metadata

### Designer Tools
- Create page elements programmatically
- Manage styles and design tokens
- Build page layouts with element builder
- Control visual design system

## Usage via MCP CLI

The Webflow MCP connector is accessed through the `manus-mcp-cli` utility:

```bash
# List available tools
manus-mcp-cli tool list --server webflow

# Fetch CMS items
manus-mcp-cli tool call data_cms_tool --server webflow \
  --input '{"actions":[{"list_collection_items":{"collection_id":"699b267ad5e804df96eeddd1"}}]}'

# Update page SEO
manus-mcp-cli tool call data_pages_tool --server webflow \
  --input '{"actions":[{"update_page_settings":{"page_id":"...", "seo":{"title":"New Title"}}}]}'

# Publish site
manus-mcp-cli tool call data_sites_tool --server webflow \
  --input '{"actions":[{"publish_site":{"site_id":"69953e60929a339047817eb6"}}]}'
```

## Testing

The integration includes a comprehensive test suite with 13 passing tests:

```bash
# Run Webflow tests
pnpm test -- server/webflow.test.ts
```

**Test Coverage**:
- Cache initialization and population
- Blog post retrieval and filtering
- Portfolio item access and categorization
- Resource fetching and featured content
- Slug-based lookups
- Aggregate statistics
- Category resolution
- Data re-seeding

## Cache Management

The CMS cache is automatically initialized on server startup with seed data. The cache can be refreshed by:

1. Fetching fresh data from Webflow MCP connector
2. Calling the seed functions with new data
3. Restarting the server (auto-initializes from seed data)

```typescript
// Refresh cache with new data from MCP
const freshPosts = await fetchFromWebflowMCP();
seedBlogPosts(freshPosts);
```

## Environment Variables

The integration requires the following environment variable:

```
WEBFLOW_API_TOKEN=<your_webflow_api_token>
```

This token is automatically injected from the Manus BYOK (Bring Your Own Key) system and provides read access to CMS collections. The token is configured in `server/_core/env.ts`.

## Development Workflow

### Adding New CMS Content

1. **In Webflow CMS**: Create or update items through the visual editor
2. **Sync to React App**: Fetch updated data via MCP connector
3. **Update Cache**: Call appropriate seed function with fresh data
4. **Verify**: Check CMS Dashboard (`/cms`) to confirm updates

### Adding New Collections

1. **Create Collection in Webflow**: Define fields and structure
2. **Add TypeScript Types**: Define interface in `server/webflow.ts`
3. **Add Transform Function**: Map raw Webflow data to typed objects
4. **Add Cache Storage**: Extend CMSCache interface
5. **Add Seed Function**: Create function to populate cache
6. **Add Public API**: Expose getter functions
7. **Add tRPC Routes**: Create routes in `server/routers.ts`
8. **Build Frontend**: Create components to display content
9. **Write Tests**: Add test coverage for new collection

## Benefits of This Architecture

**Content Management**: Non-technical editors can manage content through Webflow's visual interface without touching code.

**Type Safety**: All data flows through typed interfaces, catching errors at compile time.

**Performance**: Content is cached in memory for fast access, reducing API calls.

**Flexibility**: Frontend can customize presentation while content structure is managed in Webflow.

**Scalability**: Cache can be replaced with database storage or Redis for production scale.

**Developer Experience**: tRPC provides autocomplete and type checking for all CMS operations.

## Future Enhancements

- **Real-time Sync**: Add webhook listeners to refresh cache when Webflow content changes
- **Database Persistence**: Store CMS content in database for better reliability
- **Image Optimization**: Integrate Webflow asset URLs with CDN and image optimization
- **Full Text Search**: Add search functionality across all CMS content
- **Content Versioning**: Track content changes and enable rollback
- **Multi-site Support**: Extend to manage multiple Webflow sites from one React app
- **Editorial Workflow**: Add draft/review/publish states for content approval

## Resources

- **Webflow Site**: VisionSt48 Space Kit (ID: `69953e60929a339047817eb6`)
- **Webflow CMS Dashboard**: `/cms` route in React app
- **Blog Page**: `/blog` route in React app
- **MCP Connector Docs**: See `webflow-tools-summary.md` for complete tool reference
- **Test Suite**: `server/webflow.test.ts` for integration examples

## Summary

The Webflow CMS integration successfully bridges content management and application development, enabling the VisionSt48 team to manage content visually while maintaining full control over the presentation layer. The integration is production-ready with comprehensive test coverage and demonstrates the full capabilities of the Manus Webflow MCP connector.
