import { useState } from "react";
import { Play, Music, Video } from "lucide-react";

export type MediaType = "youtube" | "soundcloud";

export interface MediaItem {
  id: string;
  title: string;
  description?: string;
  url: string;
  type: MediaType;
  thumbnail?: string;
}

interface MediaEmbedProps {
  item: MediaItem;
  autoplay?: boolean;
  className?: string;
}

/**
 * Extract YouTube video ID from various URL formats
 * Supports: youtube.com/watch?v=ID, youtu.be/ID, youtube.com/embed/ID
 */
function getYouTubeId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /^([a-zA-Z0-9_-]{11})$/, // Direct ID
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

/**
 * Extract SoundCloud track URL or convert to embed format
 */
function getSoundCloudEmbedUrl(url: string): string {
  // If already an embed URL, return as-is
  if (url.includes("w.soundcloud.com/player")) {
    return url;
  }
  
  // Convert regular SoundCloud URL to embed format
  return `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&color=%2300aabb&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=true`;
}

export function MediaEmbed({ item, autoplay = false, className = "" }: MediaEmbedProps) {
  const [isLoaded, setIsLoaded] = useState(false);

  if (item.type === "youtube") {
    const videoId = getYouTubeId(item.url);
    
    if (!videoId) {
      return (
        <div className="bg-destructive/10 text-destructive p-4 rounded-lg">
          Invalid YouTube URL: {item.url}
        </div>
      );
    }

    const embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}${autoplay ? "?autoplay=1" : ""}`;
    const thumbnailUrl = item.thumbnail || `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;

    return (
      <div className={`relative w-full ${className}`}>
        {!isLoaded && (
          <div 
            className="absolute inset-0 bg-cover bg-center rounded-lg cursor-pointer group"
            style={{ backgroundImage: `url(${thumbnailUrl})` }}
            onClick={() => setIsLoaded(true)}
          >
            <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors flex items-center justify-center rounded-lg">
              <div className="bg-primary/90 group-hover:bg-primary transition-colors rounded-full p-6">
                <Play className="h-12 w-12 text-primary-foreground fill-current" />
              </div>
            </div>
            {item.title && (
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 rounded-b-lg">
                <h3 className="text-white font-medium text-lg">{item.title}</h3>
                {item.description && (
                  <p className="text-white/80 text-sm mt-1">{item.description}</p>
                )}
              </div>
            )}
          </div>
        )}
        {isLoaded && (
          <iframe
            src={embedUrl}
            title={item.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full aspect-video rounded-lg"
          />
        )}
      </div>
    );
  }

  if (item.type === "soundcloud") {
    const embedUrl = getSoundCloudEmbedUrl(item.url);

    return (
      <div className={`relative w-full ${className}`}>
        {!isLoaded && (
          <div 
            className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg p-8 cursor-pointer group hover:from-orange-600 hover:to-orange-700 transition-all"
            onClick={() => setIsLoaded(true)}
          >
            <div className="flex items-center gap-4">
              <div className="bg-white/20 rounded-full p-4">
                <Music className="h-8 w-8 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-white font-medium text-lg">{item.title}</h3>
                {item.description && (
                  <p className="text-white/80 text-sm mt-1">{item.description}</p>
                )}
              </div>
              <Play className="h-10 w-10 text-white/80 group-hover:text-white transition-colors" />
            </div>
          </div>
        )}
        {isLoaded && (
          <iframe
            src={embedUrl}
            title={item.title}
            allow="autoplay"
            className="w-full h-[166px] rounded-lg"
          />
        )}
      </div>
    );
  }

  return null;
}

interface MediaPlaylistProps {
  items: MediaItem[];
  title?: string;
  description?: string;
  className?: string;
}

export function MediaPlaylist({ items, title, description, className = "" }: MediaPlaylistProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const currentItem = items[currentIndex];

  if (items.length === 0) {
    return (
      <div className="bg-muted p-8 rounded-lg text-center">
        <p className="text-muted-foreground">No media items in this playlist</p>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {(title || description) && (
        <div>
          {title && <h2 className="text-2xl font-serif font-bold mb-2">{title}</h2>}
          {description && <p className="text-muted-foreground">{description}</p>}
        </div>
      )}

      {/* Main player */}
      <MediaEmbed item={currentItem} />

      {/* Playlist items */}
      {items.length > 1 && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium uppercase tracking-wide opacity-60">
            Playlist ({items.length} items)
          </h3>
          <div className="grid gap-2">
            {items.map((item, index) => (
              <button
                key={item.id}
                onClick={() => setCurrentIndex(index)}
                className={`flex items-center gap-3 p-3 rounded-lg text-left transition-colors ${
                  index === currentIndex
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted hover:bg-muted/80"
                }`}
              >
                <div className={`flex-shrink-0 ${
                  index === currentIndex ? "text-primary-foreground" : "text-muted-foreground"
                }`}>
                  {item.type === "youtube" ? (
                    <Video className="h-5 w-5" />
                  ) : (
                    <Music className="h-5 w-5" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{item.title}</p>
                  {item.description && (
                    <p className={`text-sm truncate ${
                      index === currentIndex ? "opacity-90" : "opacity-60"
                    }`}>
                      {item.description}
                    </p>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
