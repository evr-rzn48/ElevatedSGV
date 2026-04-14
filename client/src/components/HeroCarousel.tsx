import { useState, useEffect, useMemo } from 'react';

interface HeroCarouselProps {
  images: string[];
  interval?: number; // milliseconds
}

/**
 * HeroCarousel - Rotating hero image carousel with cloud fade transitions
 * 
 * Features:
 * - Auto-rotates through images at specified interval
 * - Cloud fade in/out transitions (smooth opacity changes)
 * - Randomizes image order on mount
 * - Preloads all images for smooth transitions
 * - Pauses on hover
 */
export function HeroCarousel({ images, interval = 10000 }: HeroCarouselProps) {
  // Randomize image order on mount (useMemo ensures it only happens once)
  const shuffledImages = useMemo(() => {
    const shuffled = [...images];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }, [images]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Preload all images
  useEffect(() => {
    shuffledImages.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, [shuffledImages]);

  // Auto-rotate images
  useEffect(() => {
    if (isPaused || shuffledImages.length <= 1) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % shuffledImages.length);
    }, interval);

    return () => clearInterval(timer);
  }, [shuffledImages.length, interval, isPaused]);

  return (
    <div
      className="absolute inset-0 overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {shuffledImages.map((image, index) => (
        <div
          key={image}
          className="absolute inset-0 transition-opacity duration-[2000ms] ease-in-out flex items-center justify-center bg-foreground"
          style={{
            opacity: currentIndex === index ? 1 : 0,
            zIndex: currentIndex === index ? 1 : 0,
          }}
        >
          <img
            src={image}
            alt="Hero image"
            className="w-full h-full object-contain"
            loading="eager"
          />
        </div>
      ))}
    </div>
  );
}
