# VisionSt48 Website Update Guide

**Last updated:** March 2026  
**Stack:** React 19 · Tailwind 4 · tRPC 11 · Drizzle ORM · MySQL · Printify API · Stripe

This guide covers every common update scenario for the VisionSt48 website — from changing a navigation link to adding a new blog post to managing orders. Each section identifies the exact file to edit and the minimal change required, so updates stay targeted and safe.

---

## Table of Contents

1. [Navigation & Announcement Bar](#1-navigation--announcement-bar)
2. [Homepage Hero Slides](#2-homepage-hero-slides)
3. [Product Catalog (Printify Sync)](#3-product-catalog-printify-sync)
4. [Resource Library](#4-resource-library)
5. [Blog Posts](#5-blog-posts)
6. [Community Pages](#6-community-pages)
7. [Design Gallery & Portfolio](#7-design-gallery--portfolio)
8. [Contact & FAQ](#8-contact--faq)
9. [Admin Dashboard](#9-admin-dashboard)
10. [Orders & Fulfillment](#10-orders--fulfillment)
11. [Global Styles & Branding](#11-global-styles--branding)
12. [Adding a New Page](#12-adding-a-new-page)
13. [Deploying Changes](#13-deploying-changes)
14. [Quick Reference: File Map](#14-quick-reference-file-map)

---

## 1. Navigation & Announcement Bar

**File:** `client/src/components/SiteHeader.tsx`

The `SiteHeader` component is the single source of truth for all navigation across the site. Every page uses it, so a change here propagates everywhere instantly.

### Changing the announcement bar text

Locate the `announcement` default prop near the top of the component:

```tsx
export default function SiteHeader({
  announcement = "Building Tomorrow in the Now",
  ...
})
```

Replace the string with your new message. To hide the bar on a specific page, pass `announcement={false}` when using `<SiteHeader />` on that page.

### Adding or reordering navigation links

Edit the `NAV_LINKS` array at the top of the file:

```tsx
const NAV_LINKS = [
  { href: "/shop",    label: "SHOP",                side: "left"  },
  { href: "/gallery", label: "GALLERY",             side: "left"  },
  { href: "/",        label: "COMMUNITY RESOURCES", side: "right" },
  { href: "/contact", label: "CONTACT",             side: "right" },
] as const;
```

| Field | Purpose |
|-------|---------|
| `href` | Route path the link navigates to |
| `label` | Text displayed in the nav bar (use ALL CAPS to match the brand style) |
| `side` | `"left"` places the link to the left of the logo; `"right"` to the right |

The mobile full-screen drawer is built automatically from the same array — no separate mobile update is needed.

---

## 2. Homepage Hero Slides

**File:** `client/src/pages/CommunityResourcesHome.tsx`

The homepage features a 5-slide auto-advancing hero. Each slide is defined in the `heroSlides` array near the top of the component.

```tsx
const heroSlides = [
  {
    id: "shop",
    tag: "NEW ARRIVALS",
    headline: "Wear the Vision.",
    accentWord: "Vision",
    subtext: "Mindfulness-forward apparel...",
    cta: { label: "Shop Now", href: "/shop" },
    ctaSecondary: { label: "View Gallery", href: "/gallery" },
    bgImage: "https://cdn-url/your-image.jpg",
    bgOpacity: 0.55,
  },
  // ... more slides
];
```

| Field | Purpose |
|-------|---------|
| `tag` | Small badge above the headline (e.g., "NEW ARRIVALS") |
| `headline` | Main hero text |
| `accentWord` | One word within `headline` that renders in amber accent color |
| `subtext` | Supporting paragraph below the headline |
| `cta` / `ctaSecondary` | Primary and secondary call-to-action buttons |
| `bgImage` | CDN URL for the background image |
| `bgOpacity` | Overlay darkness (0 = transparent, 1 = fully dark) |

To change the slide timing, find `const SLIDE_INTERVAL_MS = 5000` and adjust the value in milliseconds.

---

## 3. Product Catalog (Printify Sync)

Products are pulled live from the Printify Etsy shop (ID 23222073) and cached in the database. You do not edit product data in code — all product management happens in Printify.

### Updating products on the website

1. Make your changes in [Printify](https://printify.com) — add, edit, or unpublish products in the Etsy shop.
2. Navigate to **Admin → Sync** (`/admin/sync`) on the website and click **Sync Now**. The site will re-fetch all products, variants, images, and shipping data.
3. Alternatively, the sync runs automatically every night at midnight PST via a scheduled cron job.

### What syncs automatically

| Data | Source | Synced |
|------|--------|--------|
| Product title, description | Printify | Yes |
| Variants (size, color, price) | Printify | Yes |
| Product images | Printify | Yes |
| Shipping costs & production time | Printify blueprint | Yes |
| Inventory / stock levels | Printify | Yes |
| Product visibility (published/draft) | Printify | Yes |

### Changing which shop is synced

The active shop ID is stored as the environment variable `PRINTIFY_SHOP_ID_ETSY`. To switch shops, update this value in **Settings → Secrets** in the Manus management UI.

---

## 4. Resource Library

**File:** `client/src/data/resourcesData.tsx`

All 88 curated resources live in a single data file. This is a plain TypeScript array — no database or API call required.

### Adding a new resource

Append a new object to the `resources` array following this shape:

```tsx
{
  title: "Resource Name",
  description: "One or two sentences describing what this resource offers.",
  category: "community",           // see valid categories below
  icon: <Users className="h-5 w-5" />,
  link: "https://example.org",
  linkLabel: "Visit Site",
  tags: ["tag1", "tag2"],
  featured: false,                 // set true to highlight in the featured strip
},
```

### Valid categories

| Value | Display Name |
|-------|-------------|
| `informed-shopping` | Informed Shopping |
| `citizen-science` | Citizen Science |
| `community` | Community |
| `emergency` | Emergency Preparedness |
| `foss` | Free & Open Source |
| `mindfulness` | Mindfulness |
| `mutual-aid` | Mutual Aid |
| `creative-practice` | Creative Practice |

### Marking a resource as featured

Set `featured: true` on any resource to have it appear in the "Featured Resources" strip at the top of the Resources tab on the homepage. Keep this to 3–5 resources for visual balance.

---

## 5. Blog Posts

Blog posts are stored in the MySQL database. There are two ways to manage them.

### Option A — Database UI (recommended for non-developers)

1. Open the **Database** panel in the Manus management UI.
2. Navigate to the `blog_posts` table.
3. Insert a new row or edit an existing one directly in the table editor.

The required fields are:

| Field | Description |
|-------|-------------|
| `title` | Post headline |
| `slug` | URL-safe identifier, e.g., `my-post-title` (must be unique) |
| `content` | Full post body — supports plain text or HTML |
| `excerpt` | Short summary shown on the blog listing page |
| `cover_image` | CDN URL for the header image |
| `tags` | Comma-separated tag list, e.g., `mindfulness,community,practice` |
| `status` | `draft` (hidden) or `published` (visible) |
| `published_at` | Timestamp when the post goes live |

### Option B — Ask Manus to create a post

Describe the post topic in chat and Manus will write the content, generate a slug, and insert it into the database directly.

---

## 6. Community Pages

The Community section has five sub-pages. Each is a standalone React component.

| Page | Route | File |
|------|-------|------|
| Community Hub | `/community` | `client/src/pages/CommunityHub.tsx` |
| Resource Library | `/community/resources` | `client/src/pages/CommunityResources.tsx` |
| Mutual Aid | `/community/mutual-aid` | `client/src/pages/CommunityMutualAid.tsx` |
| Touch Grass | `/community/touch-grass` | `client/src/pages/TouchGrass.tsx` |
| Creative Council | `/community/creative-council` | `client/src/pages/CommunityCreativeCouncil.tsx` |

Each file contains its own content arrays (event listings, links, descriptions) near the top of the component. Locate the relevant array and edit the objects directly. All fields are plain strings — no API calls are involved.

### Emergency contacts

Emergency contacts are managed through the admin panel at `/admin/emergency-contacts`. Changes take effect immediately without a code deployment.

---

## 7. Design Gallery & Portfolio

**Files:**
- `client/src/pages/DesignGallery.tsx` — the filterable design grid
- `client/src/pages/Portfolio.tsx` — the full portfolio with lightbox

Both pages use local data arrays defined at the top of each file. To add a new design:

1. Upload the image to the CDN using the `manus-upload-file --webdev` command (or ask Manus to do it).
2. Copy the returned CDN URL.
3. Add a new entry to the `designs` or `portfolioItems` array in the relevant file:

```tsx
{
  id: 21,
  title: "New Design Name",
  collection: "Beyond Possible",   // or "SGV Designs", "Poster Prints", etc.
  image: "https://cdn-url/your-image.jpg",
  badge: "New",                    // optional
  description: "Short description for the lightbox view.",
},
```

---

## 8. Contact & FAQ

### Contact form

**File:** `client/src/pages/Contact.tsx`

The contact form fields (name, email, subject, message) are wired to the `contact.submit` tRPC procedure. Submissions are stored in the database and trigger an owner notification. No code change is needed to receive messages — they appear in the database `contact_submissions` table.

To change the form fields, edit the JSX in `Contact.tsx` and update the corresponding tRPC input schema in `server/routers.ts` under `contact.submit`.

### FAQ entries

**File:** `client/src/pages/FAQ.tsx`

FAQ items are stored in a `faqs` array near the top of the file:

```tsx
const faqs = [
  {
    question: "What is your return policy?",
    answer: "We accept returns within 30 days...",
    category: "orders",
  },
  // ...
];
```

Add, remove, or reorder objects in this array. The accordion UI rebuilds automatically.

---

## 9. Admin Dashboard

The admin section is accessible only to users with the `admin` role. The following admin pages are available:

| Page | Route | Purpose |
|------|-------|---------|
| Orders | `/admin/orders` | View all orders, Printify submission status, retry failed submissions |
| Emergency Contacts | `/admin/emergency-contacts` | Add/edit/remove emergency contact listings |
| Sync | `/admin/sync` | Manually trigger a Printify product sync |

### Promoting a user to admin

Run the following SQL in the **Database** panel (replace the email with the target user's email):

```sql
UPDATE users SET role = 'admin' WHERE email = 'user@example.com';
```

---

## 10. Orders & Fulfillment

### Order lifecycle

```
Customer checks out → Stripe payment → Webhook fires → Order saved to DB
→ Printify order submitted automatically → Printify fulfills & ships
→ Tracking number returned to customer account page
```

### Checking order status

Navigate to `/admin/orders`. Each order card shows:

- Payment status (paid / pending / failed)
- Fulfillment status (pending / processing / shipped / delivered)
- Printify submission status (submitted / failed / skipped)
- Printify Order ID (links to Printify dashboard)

### Retrying a failed Printify submission

If the Printify submission failed (shown in amber on the order card), open the order detail dialog and click **Retry Printify Submission**. The system will re-attempt the submission and update the status in real time.

### Manual order lookup in Printify

Use the Printify Order ID shown in the admin dashboard to find the corresponding order at [printify.com/app/orders](https://printify.com/app/orders).

---

## 11. Global Styles & Branding

**Files:**
- `client/src/index.css` — CSS variables, color palette, typography
- `client/index.html` — Google Fonts CDN link

### Changing the accent color (amber)

In `index.css`, locate the `:root` block and update the `--accent` variable:

```css
:root {
  --accent: oklch(0.75 0.18 75);   /* amber — change this value */
  --accent-foreground: oklch(0.15 0 0);
}
```

Use OKLCH format for Tailwind 4 compatibility. Tools like [oklch.com](https://oklch.com) make it easy to pick a color and copy the value.

### Changing the site font

1. Visit [fonts.google.com](https://fonts.google.com) and select a font.
2. Copy the `<link>` embed code.
3. Replace the existing font link in `client/index.html`.
4. Update the `--font-sans` or `--font-serif` variable in `index.css` to reference the new font name.

### Changing the announcement bar text globally

See [Section 1](#1-navigation--announcement-bar) — edit the `announcement` default prop in `SiteHeader.tsx`.

---

## 12. Adding a New Page

Follow these four steps to add any new page to the site:

**Step 1 — Create the page component**

Create a new file at `client/src/pages/YourPage.tsx`. Use an existing page as a template. Always include `<SiteHeader />` at the top of the returned JSX.

**Step 2 — Register the route**

Open `client/src/App.tsx` and add a `<Route>` inside the `<Switch>` block:

```tsx
import YourPage from "./pages/YourPage";
// ...
<Route path="/your-page" component={YourPage} />
```

**Step 3 — Add a navigation link (if needed)**

If the page should appear in the main nav, add it to the `NAV_LINKS` array in `SiteHeader.tsx` (see [Section 1](#1-navigation--announcement-bar)).

**Step 4 — Add a tRPC procedure (if the page needs data)**

Define the procedure in `server/routers.ts`, add a query helper in `server/db.ts`, and call it from the page with `trpc.yourFeature.useQuery()`.

---

## 13. Deploying Changes

### Via Manus (recommended)

1. Make your changes in chat by describing what you want updated.
2. Manus will implement, test, and save a checkpoint automatically.
3. Click the **Publish** button in the Manus management UI header to deploy to production.

### Via the visual editor

Open the **Preview** panel in the Manus management UI. Click any element on the page to adjust colors, spacing, text, or layout directly. Changes create a new checkpoint automatically.

### Via GitHub

The project is synced to GitHub. You can clone the repository, make changes locally, and push to the `main` branch. Manus will detect the changes on the next sync.

```bash
git clone <your-repo-url>
cd visionst48
pnpm install
pnpm dev          # start local dev server
pnpm test         # run all 237 tests
pnpm db:push      # push schema changes to the database
```

### Before publishing a major update

Run `pnpm test` to confirm all 237 tests pass. If any fail, do not publish until they are resolved.

---

## 14. Quick Reference: File Map

| What you want to change | File to edit |
|------------------------|-------------|
| Announcement bar text | `client/src/components/SiteHeader.tsx` |
| Navigation links | `client/src/components/SiteHeader.tsx` |
| Homepage hero slides | `client/src/pages/CommunityResourcesHome.tsx` |
| Homepage default tab | `client/src/pages/CommunityResourcesHome.tsx` |
| Resource library entries | `client/src/data/resourcesData.tsx` |
| Blog posts | Database `blog_posts` table |
| Emergency contacts | Admin UI at `/admin/emergency-contacts` |
| FAQ entries | `client/src/pages/FAQ.tsx` |
| Design gallery items | `client/src/pages/DesignGallery.tsx` |
| Portfolio items | `client/src/pages/Portfolio.tsx` |
| Contact form fields | `client/src/pages/Contact.tsx` + `server/routers.ts` |
| Community Hub content | `client/src/pages/CommunityHub.tsx` |
| Mutual Aid content | `client/src/pages/CommunityMutualAid.tsx` |
| Touch Grass content | `client/src/pages/TouchGrass.tsx` |
| Creative Council content | `client/src/pages/CommunityCreativeCouncil.tsx` |
| Global accent color | `client/src/index.css` (`--accent` variable) |
| Site font | `client/index.html` + `client/src/index.css` |
| Product catalog | Printify dashboard → Admin Sync at `/admin/sync` |
| Order management | Admin UI at `/admin/orders` |
| User roles | Database `users` table (`role` column) |
| All routes | `client/src/App.tsx` |
| Backend procedures | `server/routers.ts` |
| Database schema | `drizzle/schema.ts` → run `pnpm db:push` |

---

*For questions or changes that go beyond this guide, describe what you need in the Manus chat and the system will handle implementation, testing, and deployment.*
