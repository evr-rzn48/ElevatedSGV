/**
 * MediaLibraryInsert — Randomly surfaces portfolio assets (art, poetry, audio)
 * across every page to weave the inner narrative IP through the commerce experience.
 *
 * Usage:
 *   <MediaLibraryInsert count={3} type="image" layout="horizontal" />
 *   <MediaLibraryInsert count={1} type="poem" layout="spotlight" />
 *   <MediaLibraryInsert count={3} collection="inner-narrative" refreshInterval={30000} />
 */

import { trpc } from "@/lib/trpc";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef } from "react";
import { Music, FileText, ImageIcon, Volume2 } from "lucide-react";

// ─── Types ─────────────────────────────────────────────────────────────────

type AssetType = "image" | "poem" | "audio" | "video";

interface MediaAsset {
  id: number;
  type: AssetType;
  title: string;
  description: string | null;
  fileUrl: string;
  thumbnailUrl: string | null;
  tags: string | null;
  collection: string | null;
  displayWeight: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

interface MediaLibraryInsertProps {
  count?: number;
  type?: AssetType;
  collection?: string;
  /** horizontal: row of cards | masonry: 2-col grid | spotlight: single large feature */
  layout?: "horizontal" | "masonry" | "spotlight";
  /** ms — set to 0 or omit to disable auto-refresh */
  refreshInterval?: number;
  className?: string;
}

// ─── Sub-components ────────────────────────────────────────────────────────

function ImageCard({ asset }: { asset: MediaAsset }) {
  return (
    <div className="relative overflow-hidden rounded-lg group aspect-square bg-muted">
      <img
        src={asset.fileUrl}
        alt={asset.title}
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        loading="lazy"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3">
        <p className="text-white text-sm font-serif italic truncate">{asset.title}</p>
      </div>
    </div>
  );
}

function PoemCard({ asset }: { asset: MediaAsset }) {
  return (
    <div className="border border-border rounded-lg p-6 bg-muted/30 flex flex-col gap-3 h-full">
      <div className="flex items-center gap-2 text-muted-foreground">
        <FileText className="h-4 w-4 flex-shrink-0" />
        <span className="text-xs uppercase tracking-widest font-medium">Poem</span>
      </div>
      {asset.thumbnailUrl && (
        <img src={asset.thumbnailUrl} alt="" className="w-full h-32 object-cover rounded opacity-60" />
      )}
      <h4 className="font-serif text-lg font-semibold leading-tight">{asset.title}</h4>
      {asset.description && (
        <p className="text-sm text-muted-foreground font-serif italic leading-relaxed line-clamp-4">
          {asset.description}
        </p>
      )}
      <p className="text-xs text-muted-foreground/60 mt-auto">— EL Visionworks48</p>
    </div>
  );
}

function AudioCard({ asset }: { asset: MediaAsset }) {
  const audioRef = useRef<HTMLAudioElement>(null);

  return (
    <div className="border border-border rounded-lg p-5 bg-muted/30 flex flex-col gap-3">
      <div className="flex items-center gap-2 text-muted-foreground">
        <Volume2 className="h-4 w-4 flex-shrink-0" />
        <span className="text-xs uppercase tracking-widest font-medium">
          {asset.collection ?? "Audio"}
        </span>
      </div>
      {asset.thumbnailUrl && (
        <img src={asset.thumbnailUrl} alt="" className="w-full h-28 object-cover rounded opacity-70" />
      )}
      <h4 className="font-serif text-base font-semibold leading-snug">{asset.title}</h4>
      {asset.description && (
        <p className="text-xs text-muted-foreground italic line-clamp-2">{asset.description}</p>
      )}
      <audio
        ref={audioRef}
        src={asset.fileUrl}
        controls
        className="w-full h-8 mt-1"
        preload="none"
      />
    </div>
  );
}

function MediaAssetCard({ asset }: { asset: MediaAsset }) {
  switch (asset.type) {
    case "image":
      return <ImageCard asset={asset} />;
    case "poem":
      return <PoemCard asset={asset} />;
    case "audio":
      return <AudioCard asset={asset} />;
    default:
      return null;
  }
}

// Spotlight layout — one large feature with text overlay
function SpotlightLayout({ asset }: { asset: MediaAsset }) {
  if (asset.type === "image") {
    return (
      <div className="relative w-full rounded-xl overflow-hidden aspect-[16/7] bg-muted group">
        <img
          src={asset.fileUrl}
          alt={asset.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-103"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/20 to-transparent flex items-end p-8">
          <div>
            <p className="text-white/70 text-xs uppercase tracking-widest mb-1">From the Studio</p>
            <p className="text-white font-serif text-xl italic">{asset.title}</p>
          </div>
        </div>
      </div>
    );
  }
  if (asset.type === "poem") {
    return (
      <div className="w-full border border-border rounded-xl p-10 bg-muted/20 text-center">
        <p className="text-muted-foreground text-xs uppercase tracking-widest mb-4">From the Collection</p>
        <h3 className="font-serif text-2xl font-bold mb-4">{asset.title}</h3>
        {asset.description && (
          <p className="font-serif text-lg italic text-foreground/80 leading-relaxed max-w-xl mx-auto">
            {asset.description}
          </p>
        )}
        <p className="text-xs text-muted-foreground mt-6">— EL Visionworks48</p>
      </div>
    );
  }
  if (asset.type === "audio") {
    return (
      <div className="w-full border border-border rounded-xl p-8 bg-muted/20 flex items-center gap-6">
        {asset.thumbnailUrl && (
          <img src={asset.thumbnailUrl} alt="" className="w-24 h-24 object-cover rounded-lg flex-shrink-0" />
        )}
        <div className="flex-1 min-w-0">
          <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">Now Listening</p>
          <h3 className="font-serif text-xl font-bold mb-3">{asset.title}</h3>
          <audio src={asset.fileUrl} controls className="w-full" preload="none" />
        </div>
      </div>
    );
  }
  return null;
}

// ─── Skeleton ──────────────────────────────────────────────────────────────

function MediaSkeleton({ layout }: { layout: MediaLibraryInsertProps["layout"] }) {
  if (layout === "spotlight") {
    return <div className="w-full h-48 rounded-xl bg-muted animate-pulse" />;
  }
  return (
    <div className={layout === "masonry" ? "columns-2 gap-4" : "flex gap-4"}>
      {[...Array(3)].map((_, i) => (
        <div key={i} className="h-40 flex-1 rounded-lg bg-muted animate-pulse" />
      ))}
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────

export function MediaLibraryInsert({
  count = 3,
  type,
  collection,
  layout = "horizontal",
  refreshInterval = 0,
  className = "",
}: MediaLibraryInsertProps) {
  const { data, isLoading, refetch } = trpc.media.random.useQuery(
    { count, type, collection },
    { staleTime: 60_000 }
  );

  useEffect(() => {
    if (!refreshInterval) return;
    const id = setInterval(() => { refetch(); }, refreshInterval);
    return () => clearInterval(id);
  }, [refreshInterval, refetch]);

  if (isLoading) {
    return <MediaSkeleton layout={layout} />;
  }

  const assets: MediaAsset[] = data?.assets ?? [];

  if (!assets.length) return null;

  const containerClass = (() => {
    switch (layout) {
      case "spotlight":
        return "w-full";
      case "masonry":
        return "columns-2 gap-4 space-y-4";
      case "horizontal":
      default:
        return "flex gap-4 overflow-x-auto pb-1";
    }
  })();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={assets.map((a) => a.id).join("-")}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className={`${containerClass} ${className}`}
      >
        {layout === "spotlight" && assets[0] ? (
          <SpotlightLayout asset={assets[0]} />
        ) : (
          assets.map((asset) => (
            <motion.div
              key={asset.id}
              className={layout === "horizontal" ? "flex-shrink-0 w-64 md:w-72" : "break-inside-avoid mb-4"}
              whileHover={{ y: -2 }}
              transition={{ duration: 0.2 }}
            >
              <MediaAssetCard asset={asset} />
            </motion.div>
          ))
        )}
      </motion.div>
    </AnimatePresence>
  );
}

export default MediaLibraryInsert;
