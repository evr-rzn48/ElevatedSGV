import { Button } from "@/components/ui/button";
import { Facebook, Twitter, Linkedin, Link2, Instagram } from "lucide-react";
import { useState } from "react";

interface SocialShareProps {
  url: string;
  title: string;
  description?: string;
  image?: string;
  hashtags?: string[];
  variant?: "default" | "compact" | "floating";
}

/**
 * Social media sharing component
 * Supports Facebook, Twitter, LinkedIn, Instagram (copy link), and generic link copying
 */
export function SocialShare({
  url,
  title,
  description,
  image,
  hashtags = [],
  variant = "default",
}: SocialShareProps) {
  const [copied, setCopied] = useState(false);

  // Ensure URL is absolute
  const shareUrl = url.startsWith("http") ? url : `${window.location.origin}${url}`;
  
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(title);
  const encodedDescription = description ? encodeURIComponent(description) : "";
  const hashtagString = hashtags.join(",");

  const shareLinks = {
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    twitter: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}${hashtagString ? `&hashtags=${hashtagString}` : ""}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    pinterest: image
      ? `https://pinterest.com/pin/create/button/?url=${encodedUrl}&media=${encodeURIComponent(image)}&description=${encodedTitle}`
      : null,
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy link:", err);
    }
  };

  const handleShare = (platform: keyof typeof shareLinks) => {
    const link = shareLinks[platform];
    if (link) {
      window.open(link, "_blank", "width=600,height=400,noopener,noreferrer");
    }
  };

  if (variant === "compact") {
    return (
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">Share:</span>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => handleShare("facebook")}
            aria-label="Share on Facebook"
          >
            <Facebook className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => handleShare("twitter")}
            aria-label="Share on Twitter"
          >
            <Twitter className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={handleCopyLink}
            aria-label={copied ? "Link copied!" : "Copy link"}
          >
            <Link2 className={`h-4 w-4 ${copied ? "text-accent" : ""}`} />
          </Button>
        </div>
      </div>
    );
  }

  if (variant === "floating") {
    return (
      <div className="fixed right-4 top-1/2 -translate-y-1/2 z-40 flex flex-col gap-2 bg-background/80 backdrop-blur-sm p-2 rounded-lg border border-border shadow-lg">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => handleShare("facebook")}
          aria-label="Share on Facebook"
          className="hover:bg-[#1877F2] hover:text-white"
        >
          <Facebook className="h-5 w-5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => handleShare("twitter")}
          aria-label="Share on Twitter"
          className="hover:bg-[#1DA1F2] hover:text-white"
        >
          <Twitter className="h-5 w-5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => handleShare("linkedin")}
          aria-label="Share on LinkedIn"
          className="hover:bg-[#0A66C2] hover:text-white"
        >
          <Linkedin className="h-5 w-5" />
        </Button>
        {shareLinks.pinterest && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => handleShare("pinterest")}
            aria-label="Share on Pinterest"
            className="hover:bg-[#E60023] hover:text-white"
          >
            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 0C5.373 0 0 5.372 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738.098.119.112.224.083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.631-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12 0-6.628-5.373-12-12-12z" />
            </svg>
          </Button>
        )}
        <div className="h-px bg-border my-1" />
        <Button
          variant="ghost"
          size="icon"
          onClick={handleCopyLink}
          aria-label={copied ? "Link copied!" : "Copy link"}
          className={copied ? "text-accent" : ""}
        >
          <Link2 className="h-5 w-5" />
        </Button>
      </div>
    );
  }

  // Default variant
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
        Share this {title.toLowerCase().includes("product") ? "product" : "post"}
      </h3>
      <div className="flex flex-wrap gap-3">
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleShare("facebook")}
          className="hover:bg-[#1877F2] hover:text-white hover:border-[#1877F2]"
        >
          <Facebook className="h-4 w-4 mr-2" />
          Facebook
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleShare("twitter")}
          className="hover:bg-[#1DA1F2] hover:text-white hover:border-[#1DA1F2]"
        >
          <Twitter className="h-4 w-4 mr-2" />
          Twitter
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleShare("linkedin")}
          className="hover:bg-[#0A66C2] hover:text-white hover:border-[#0A66C2]"
        >
          <Linkedin className="h-4 w-4 mr-2" />
          LinkedIn
        </Button>
        {shareLinks.pinterest && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleShare("pinterest")}
            className="hover:bg-[#E60023] hover:text-white hover:border-[#E60023]"
          >
            <svg className="h-4 w-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 0C5.373 0 0 5.372 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738.098.119.112.224.083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.631-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12 0-6.628-5.373-12-12-12z" />
            </svg>
            Pinterest
          </Button>
        )}
        <Button
          variant="outline"
          size="sm"
          onClick={handleCopyLink}
          className={copied ? "bg-accent text-accent-foreground border-accent" : ""}
        >
          <Link2 className="h-4 w-4 mr-2" />
          {copied ? "Copied!" : "Copy Link"}
        </Button>
      </div>
    </div>
  );
}

/**
 * Helper component for Instagram sharing (copy link with Instagram-specific message)
 */
export function InstagramShareButton({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const shareUrl = url.startsWith("http") ? url : `${window.location.origin}${url}`;
    const message = `Check out ${title}! ${shareUrl}`;
    
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleCopy}
      className={
        copied
          ? "bg-accent text-accent-foreground border-accent"
          : "hover:bg-gradient-to-r hover:from-purple-500 hover:via-pink-500 hover:to-orange-500 hover:text-white hover:border-transparent"
      }
    >
      <Instagram className="h-4 w-4 mr-2" />
      {copied ? "Copied for Instagram!" : "Share on Instagram"}
    </Button>
  );
}
