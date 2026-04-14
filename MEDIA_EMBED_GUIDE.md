# Media Embed System Guide

## Overview

The VisionSt48 website now includes a flexible media embedding system that supports **YouTube videos** and **SoundCloud audio tracks**. This system is integrated into the Portfolio and Resources pages, allowing you to showcase your music, meditation content, and visual media.

---

## Components

### MediaEmbed

A single media player component that handles both YouTube and SoundCloud embeds with privacy-focused features.

**Features:**
- Click-to-load design (saves bandwidth and improves privacy)
- Custom thumbnail support
- Automatic URL parsing for multiple YouTube formats
- Responsive design with proper aspect ratios
- Smooth loading states and transitions

### MediaPlaylist

A playlist component that organizes multiple media items with a built-in player.

**Features:**
- Sequential playback interface
- Visual playlist navigation
- Track switching with one click
- Automatic type detection (YouTube vs SoundCloud)
- Responsive grid layout

---

## Usage

### Adding Media to Portfolio Page

The Portfolio page already has placeholder URLs for your music items. To add your actual tracks:

1. Open `client/src/pages/Portfolio.tsx`
2. Find the music items (IDs 8 and 9)
3. Replace the placeholder URLs with your actual SoundCloud or YouTube URLs:

```typescript
{
  id: 8,
  title: "Ambient Meditation — Phase 1",
  description: "Ambient soundscape designed for the first 28 days...",
  category: "music",
  image: "https://files.manuscdn.com/.../image.jpg",
  tags: ["ambient", "meditation", "phase-1"],
  type: "audio",
  content: "https://soundcloud.com/your-username/your-track", // ← Replace this
},
```

**Supported URL formats:**

**YouTube:**
- `https://www.youtube.com/watch?v=VIDEO_ID`
- `https://youtu.be/VIDEO_ID`
- `https://www.youtube.com/embed/VIDEO_ID`
- `VIDEO_ID` (direct 11-character ID)

**SoundCloud:**
- `https://soundcloud.com/artist/track-name`
- `https://w.soundcloud.com/player/?url=...` (embed URL)

### Adding Meditation Playlist to Resources Page

The Resources page has a placeholder section for meditation content. To activate it:

1. Open `client/src/pages/Resources.tsx`
2. Find the "Meditation Playlist Section" (around line 786)
3. Uncomment the `<MediaPlaylist>` component
4. Add your meditation tracks:

```typescript
<MediaPlaylist
  title="Phase 1: Foundation"
  description="Meditations for the first 28 days of your AlignFlow journey"
  items={[
    {
      id: "med-1",
      title: "Morning Intention Setting",
      description: "5-minute guided practice to start your day with clarity",
      url: "https://soundcloud.com/your-username/morning-intention",
      type: "soundcloud",
    },
    {
      id: "med-2",
      title: "Breath Awareness",
      description: "10-minute meditation on conscious breathing",
      url: "https://youtube.com/watch?v=YOUR_VIDEO_ID",
      type: "youtube",
    },
    // Add more tracks...
  ]}
/>
```

---

## Privacy & Performance

### Click-to-Load Design

Both YouTube and SoundCloud embeds use a "click-to-load" approach:

1. **Initial state:** Shows a custom thumbnail with a play button overlay
2. **User clicks:** Loads the actual embed iframe
3. **Benefits:**
   - Faster page load times
   - Reduced bandwidth usage
   - Better privacy (no tracking until user clicks)
   - Improved mobile experience

### YouTube Privacy Mode

YouTube embeds use `youtube-nocookie.com` domain, which:
- Doesn't store cookies until video is played
- Reduces tracking across websites
- Complies with privacy regulations (GDPR, CCPA)

---

## Customization

### Custom Thumbnails

You can provide custom thumbnails for any media item:

```typescript
{
  id: "custom-1",
  title: "My Track",
  url: "https://soundcloud.com/...",
  type: "soundcloud",
  thumbnail: "https://your-cdn.com/custom-thumbnail.jpg", // ← Custom image
}
```

**Default behavior:**
- **YouTube:** Auto-generates thumbnail from video ID
- **SoundCloud:** Shows orange gradient with music icon

### Autoplay

Enable autoplay for specific embeds (use sparingly for UX):

```typescript
<MediaEmbed item={myItem} autoplay={true} />
```

---

## Examples

### Single YouTube Video

```typescript
<MediaEmbed
  item={{
    id: "vid-1",
    title: "Guided Visualization",
    description: "10-minute practice for morning intention",
    url: "https://youtube.com/watch?v=dQw4w9WgXcQ",
    type: "youtube",
  }}
/>
```

### SoundCloud Playlist

```typescript
<MediaPlaylist
  title="Flow State Beats"
  description="Lo-fi instrumentals for journaling and creative work"
  items={[
    {
      id: "beat-1",
      title: "Morning Flow",
      url: "https://soundcloud.com/artist/morning-flow",
      type: "soundcloud",
    },
    {
      id: "beat-2",
      title: "Evening Reflection",
      url: "https://soundcloud.com/artist/evening-reflection",
      type: "soundcloud",
    },
  ]}
/>
```

### Mixed Media Playlist

```typescript
<MediaPlaylist
  title="Mindfulness Resources"
  items={[
    {
      id: "mix-1",
      title: "Breath Meditation (Audio)",
      url: "https://soundcloud.com/...",
      type: "soundcloud",
    },
    {
      id: "mix-2",
      title: "Guided Visualization (Video)",
      url: "https://youtube.com/watch?v=...",
      type: "youtube",
    },
  ]}
/>
```

---

## Best Practices

### Content Organization

1. **Portfolio Page:**
   - Use for showcasing your creative work
   - Individual tracks with detailed descriptions
   - Link to full albums/playlists on external platforms

2. **Resources Page:**
   - Use for educational/meditation content
   - Organize into playlists by phase or theme
   - Keep descriptions focused on practice benefits

### URL Management

- **Keep URLs updated:** If you change track URLs on SoundCloud/YouTube, update them here
- **Test before publishing:** Click each embed to verify it loads correctly
- **Use descriptive titles:** Help users understand what they'll hear/see

### Performance Tips

- **Limit playlist size:** 5-10 items per playlist for best UX
- **Optimize thumbnails:** Use compressed images (< 200KB)
- **Consider bandwidth:** Users on mobile may prefer audio over video

---

## Troubleshooting

### "Invalid YouTube URL" Error

**Cause:** URL format not recognized by parser

**Solution:** Use one of the supported formats:
- `https://www.youtube.com/watch?v=VIDEO_ID`
- `https://youtu.be/VIDEO_ID`

### SoundCloud Embed Not Loading

**Cause:** Track may be private or deleted

**Solution:**
1. Verify track is public on SoundCloud
2. Test URL in browser first
3. Check for typos in URL

### Thumbnail Not Showing

**Cause:** Image URL may be broken or blocked

**Solution:**
1. Verify image URL loads in browser
2. Check CORS headers if using external CDN
3. Use default thumbnails (omit `thumbnail` field)

---

## Future Enhancements

Potential features to add:

- [ ] Spotify embed support
- [ ] Bandcamp integration
- [ ] Download links for offline access
- [ ] Playlist shuffle/repeat controls
- [ ] Keyboard shortcuts for playback
- [ ] Analytics tracking for popular tracks

---

## Technical Details

### Component Location

- **MediaEmbed component:** `client/src/components/MediaEmbed.tsx`
- **Portfolio integration:** `client/src/pages/Portfolio.tsx` (line 524-553)
- **Resources integration:** `client/src/pages/Resources.tsx` (line 771-811)

### Dependencies

- **React:** 19.x (useState, useCallback hooks)
- **Lucide Icons:** Play, Music, Video icons
- **Tailwind CSS:** All styling

### Browser Support

- Modern browsers (Chrome, Firefox, Safari, Edge)
- Mobile responsive (iOS Safari, Chrome Mobile)
- Requires JavaScript enabled

---

## Questions?

For technical support or feature requests, contact us through the website's contact form.

**Happy embedding! 🎵🎥**
