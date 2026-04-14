# Image Management Guide for VisionSt48

## Current Image Storage

All images on your site are currently hosted on **Manus CDN** at `https://files.manuscdn.com/`. These URLs are permanent and will continue to work.

## How to Update Images

### Option 1: Upload New Images to S3 (Recommended)

1. **Upload your image file:**
   ```bash
   manus-upload-file /path/to/your/image.jpg
   ```

2. **Copy the returned CDN URL** (looks like `https://files.manuscdn.com/...`)

3. **Replace the old URL in the code** (see locations below)

### Option 2: Use Images from Your Computer

If you have images on your local computer:

1. Upload them using the Manus file upload interface
2. Get the CDN URL
3. Replace in the code files

## Where Images Are Used

### 1. **Homepage Hero Background**
**File:** `client/src/pages/Home.tsx` (Line 139)
```tsx
bg-[url('https://files.manuscdn.com/user_upload_by_module/session_file/97710189/CzNEkPWMvhGSMUoc.jpg')]
```
**Purpose:** Large hero section background image

---

### 2. **Portfolio Page Items** (20 images)
**File:** `client/src/pages/Portfolio.tsx`

Each portfolio item has an `image:` field. Here are the items:

- **Line 43:** SGV Community Resilience — Bright
- **Line 52:** SGV Community Resilience — Earth Tones  
- **Line 61:** Elevate Line — Brand Identity
- **Line 70:** Integrate Collection — Visual System
- **Line 80:** Building Tomorrow (Poetry)
- **Line 90:** Forty-Eight (Poetry)
- **Line 100:** Resilience (SGV) (Poetry)
- **Line 111:** Ambient Meditation — Phase 1 (Music)
- **Line 122:** Flow State — Beats for Practice (Music)
- **Line 134:** The Alchemist's Garden (Art)
- **Line 143:** Archetype Series — The Creator (Art)
- **Line 153:** AlignFlow Journal — Prototype
- **Line 163:** I Rose From the Rose (Poster)
- **Line 172:** San Gabriel Valley — Mountains & Roses (Poster)
- **Line 181:** SGV Range — Gold Emblem (Poster)
- **Line 190:** SGV Range — Lightning Storm (Poster)
- **Line 199:** Beyond Possible — Community Resilience (Poster)
- **Line 208:** VisionSt48 — Beyond Possible (Poster)
- **Line 217:** Beyond Possible — Rose Emblem (Poster)
- **Line 226:** Beyond Possible — Martial Spirit (Poster)

**Line 294:** Portfolio hero background image

---

### 3. **Design Gallery Page** (10 images)
**File:** `client/src/pages/DesignGallery.tsx`

Each design has an `imageUrl:` field:

- **Line 28:** SGV Community Resilience — Bright
- **Line 38:** SGV Community Resilience — Earth Tones
- **Line 48:** I Rose From the Rose
- **Line 58:** San Gabriel Valley — Mountains & Roses
- **Line 68:** SGV Range — Gold Emblem
- **Line 78:** SGV Range — Lightning Storm
- **Line 88:** Beyond Possible — Community Resilience
- **Line 98:** VisionSt48 — Beyond Possible
- **Line 108:** Beyond Possible — Rose Emblem
- **Line 118:** Beyond Possible — Martial Spirit

---

## Quick Update Example

Let's say you want to replace the homepage hero image:

1. **Upload your new image:**
   ```bash
   manus-upload-file ~/Downloads/new-hero-image.jpg
   ```
   Returns: `https://files.manuscdn.com/user_upload_by_module/session_file/97710189/ABC123.jpg`

2. **Edit Home.tsx:**
   Find line 139 and replace the URL:
   ```tsx
   // Old:
   bg-[url('https://files.manuscdn.com/.../CzNEkPWMvhGSMUoc.jpg')]
   
   // New:
   bg-[url('https://files.manuscdn.com/.../ABC123.jpg')]
   ```

3. **Save the file** - the dev server will auto-reload

## Best Practices

1. **Use descriptive filenames** before uploading (e.g., `sgv-sticker-bright.png` instead of `IMG_1234.png`)

2. **Optimize images before uploading:**
   - Compress JPGs/PNGs to reduce file size
   - Use appropriate dimensions (hero images: 1920x1080, portfolio: 800x800)

3. **Keep aspect ratios consistent:**
   - Portfolio items work best as squares (1:1)
   - Hero images work best as wide rectangles (16:9)

4. **After updating images in code:**
   - Check the preview in the Management UI
   - Save a checkpoint to preserve changes
   - Test on mobile and desktop views

## Need Help?

If you need assistance updating multiple images at once, let me know which images you want to replace and I can help you update the code files.
