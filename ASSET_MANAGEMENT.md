# VisionSt48 Asset Management Guide

This guide covers how to manage images, files, and media for the VisionSt48 website using Antigravity (or any external CDN/DAM) alongside the Manus-hosted codebase.

---

## Core Principle: External Hosting for All Media

All images, PDFs, videos, and other media files must be hosted externally and referenced by their public CDN URL. Files stored inside the project directory (`client/public/`) are bundled at deploy time, which bloats the build and can cause deployment timeouts.

```tsx
// ✅ Correct — external CDN URL
<img src="https://cdn.antigravity.io/visionst48/portfolio/piece-01.webp" alt="..." />

// ❌ Wrong — local file in project directory
<img src="/images/portfolio/piece-01.jpg" alt="..." />
```

---

## Recommended Folder Structure in Antigravity

Organize your Antigravity workspace with this hierarchy so URLs are stable and easy to reference:

```
visionst48/
├── portfolio/
│   ├── originals/      ← Full-resolution source files (archive only)
│   └── web/            ← Web-optimized exports (max 1600px wide)
├── products/           ← Custom lifestyle photos for Printify products
├── blog/               ← Blog post cover images
├── hero/               ← Hero slide background images
└── brand/              ← Logo, wordmark, and brand assets
```

---

## Image Format and Size Guidelines

| Use Case | Format | Max Width | Max File Size |
|---|---|---|---|
| Hero backgrounds | WebP (JPEG fallback) | 1920px | 300 KB |
| Portfolio thumbnails | WebP | 800px | 100 KB |
| Portfolio full-size | WebP | 1600px | 400 KB |
| Blog cover images | WebP | 1200px | 200 KB |
| Product images | JPEG or WebP | 1000px | 150 KB |
| Brand logo | SVG preferred | — | < 20 KB |

Export WebP from Figma, Photoshop, or [Squoosh](https://squoosh.app) (free browser tool) before uploading to Antigravity.

---

## How to Update Portfolio / Gallery Images

The Design Gallery reads from a data file in the codebase. To add or swap an image:

1. Export the image as WebP (max 1600px wide, under 400 KB)
2. Upload to Antigravity under `visionst48/portfolio/web/`
3. Copy the public CDN URL
4. Open `client/src/data/galleryData.ts` in the Manus Code panel
5. Add or update the entry:

```ts
{
  id: "piece-08",
  title: "New Piece Title",
  category: "elevate",
  imageUrl: "https://cdn.antigravity.io/visionst48/portfolio/web/piece-08.webp",
  description: "Brief description for accessibility and SEO alt text"
}
```

6. Save — the site preview updates immediately. Publish to make it live.

---

## How to Update Hero Slide Images

Hero slide backgrounds are defined in `client/src/pages/CommunityResourcesHome.tsx` in the `heroSlides` array.

1. Upload the new background image to Antigravity under `visionst48/hero/`
2. Copy the CDN URL
3. In the Manus Code panel, find the `heroSlides` array and update the `bgImage` field:

```tsx
const heroSlides = [
  {
    id: "shop",
    title: "Wear the Vision.",
    bgImage: "https://cdn.antigravity.io/visionst48/hero/hero-shop-v2.webp",
    // ...
  },
  // ...
];
```

---

## How to Update Blog Post Cover Images

1. Upload the cover image to Antigravity under `visionst48/blog/`
2. Copy the CDN URL
3. In the Manus Database panel, find the blog post record and update the `coverImage` field with the CDN URL

---

## Printify Product Images

Printify product images sync automatically from the Etsy shop — do not override them unless you need a custom lifestyle photo. If you want a custom image for a specific product:

1. Upload the lifestyle photo to Antigravity under `visionst48/products/`
2. Copy the CDN URL
3. Store it in the database against that product's `printifyProductId` via the admin panel

---

## Cache-Busting When Replacing Images

If you replace an image at the **same URL**, browsers may serve the old cached version for hours. Always use one of these strategies:

**Option A — Rename with a version suffix (recommended)**

```
hero-shop.webp  →  hero-shop-v2.webp
```

Update the URL reference in the code at the same time.

**Option B — Append a query string**

```
https://cdn.antigravity.io/visionst48/hero/hero-shop.webp?v=2
```

This works but is less clean for CDN caching. Option A is preferred.

---

## Asset Registry

Maintain a simple spreadsheet or Notion table to track all assets:

| File Name | CDN URL | Page / Component | Last Updated | Notes |
|---|---|---|---|---|
| hero-shop-v2.webp | https://cdn.../hero-shop-v2.webp | CommunityResourcesHome hero slide 1 | Apr 2026 | — |
| piece-08.webp | https://cdn.../piece-08.webp | DesignGallery | Apr 2026 | — |
| blog-cover-01.webp | https://cdn.../blog-cover-01.webp | Blog post ID 1 | Apr 2026 | — |

This prevents orphaned assets (files uploaded but never used) and makes it easy to find what to update.

---

## Accessibility — Always Include Alt Text

Every `<img>` tag must have a descriptive `alt` attribute for screen readers and SEO:

```tsx
<img
  src="https://cdn.antigravity.io/visionst48/portfolio/web/piece-08.webp"
  alt="Elevate Liminal Cloud Zip Hoodie — charcoal grey with embroidered VisionSt48 wordmark"
/>
```

---

## Quick Reference Checklist

Before uploading any asset:

- [ ] Export as WebP (use Squoosh if needed)
- [ ] Resize to the appropriate max width for the use case
- [ ] Confirm file size is within the limit
- [ ] Name the file descriptively with a version suffix if replacing an existing asset
- [ ] Upload to the correct Antigravity folder
- [ ] Copy the CDN URL
- [ ] Update the reference in code or database
- [ ] Add descriptive `alt` text
- [ ] Log the asset in the Asset Registry
- [ ] Publish the site after code changes

---

## Key Files Reference

| What to Update | File Path |
|---|---|
| Portfolio / gallery images | `client/src/data/galleryData.ts` |
| Hero slide images | `client/src/pages/CommunityResourcesHome.tsx` → `heroSlides` array |
| Resource library entries | `client/src/data/resourcesData.tsx` |
| Blog post cover images | Manus Database panel → `blog_posts` table |
| Navigation links | `client/src/components/SiteHeader.tsx` |
| Global styles / colors | `client/src/index.css` |
| SEO meta tags | `client/index.html` |
