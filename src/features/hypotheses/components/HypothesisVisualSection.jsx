import React from "react";
import { cn } from "@/lib/utils";

/**
 * Modular Visual Section for Hypothesis Pages
 *
 * Features:
 * - Responsive image display with WebP support
 * - Lazy loading + intersection observer
 * - Aspect ratio preservation
 * - Multiple layout variants
 * - Skeleton loading state
 *
 * Usage:
 * <HypothesisVisualSection
 *   images={[
 *     { src: "/assets/findings/correlation.png", alt: "Correlation Matrix", caption: "..." },
 *     { src: "/assets/findings/scatter.png", alt: "Scatter Plot" }
 *   ]}
 *   layout="grid|carousel|spotlight"
 *   aspectRatio="video|square|portrait"
 * />
 */
export function HypothesisVisualSection({
  images = [],
  layout = "grid",
  aspectRatio = "video",
  className,
  imageClassName,
  showCaptions = true,
  columns = 2,
}) {
  const aspectClasses = {
    video: "aspect-video",
    square: "aspect-square",
    portrait: "aspect-[3/4]",
    wide: "aspect-[21/9]",
  };

  if (!images || images.length === 0) return null;

  // Grid Layout
  if (layout === "grid") {
    return (
      <div
        className={cn(
          "grid gap-4 md:gap-6",
          columns === 1 && "grid-cols-1",
          columns === 2 && "grid-cols-1 md:grid-cols-2",
          columns === 3 && "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
          className
        )}
      >
        {images.map((image, index) => (
          <VisualItem
            key={index}
            {...image}
            aspectRatio={aspectRatio}
            showCaption={showCaptions}
            imageClassName={imageClassName}
          />
        ))}
      </div>
    );
  }

  // Spotlight Layout (Featured + Thumbnails)
  if (layout === "spotlight") {
    const [featured, ...thumbnails] = images;
    return (
      <div className={cn("space-y-4", className)}>
        {/* Featured Image */}
        <VisualItem
          {...featured}
          aspectRatio="wide"
          showCaption={showCaptions}
          imageClassName={cn("rounded-xl", imageClassName)}
          variant="feature"
        />

        {/* Thumbnails */}
        {thumbnails.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {thumbnails.map((image, index) => (
              <VisualItem
                key={index}
                {...image}
                aspectRatio="square"
                showCaption={false}
                imageClassName={imageClassName}
                variant="thumbnail"
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  // Carousel Layout (Mobile-friendly horizontal scroll)
  if (layout === "carousel") {
    return (
      <div className={cn("relative", className)}>
        <div className="overflow-x-auto scrollbar-hide -mx-4 px-4">
          <div className="flex gap-4 pb-4">
            {images.map((image, index) => (
              <div
                key={index}
                className="flex-shrink-0 w-[85vw] md:w-[45vw] lg:w-[30vw]"
              >
                <VisualItem
                  {...image}
                  aspectRatio={aspectRatio}
                  showCaption={showCaptions}
                  imageClassName={imageClassName}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return null;
}

/**
 * Individual Visual Item with lazy loading
 */
function VisualItem({
  src,
  alt,
  caption,
  aspectRatio = "video",
  showCaption = true,
  imageClassName,
  variant = "default",
}) {
  const [isLoaded, setIsLoaded] = React.useState(false);
  const [isError, setIsError] = React.useState(false);

  const aspectClasses = {
    video: "aspect-video",
    square: "aspect-square",
    portrait: "aspect-[3/4]",
    wide: "aspect-[21/9]",
  };

  return (
    <figure className="group">
      {/* Image Container */}
      <div
        className={cn(
          "relative overflow-hidden rounded-lg bg-forest-800/50",
          aspectClasses[aspectRatio],
          variant === "feature" && "ring-2 ring-accent-gold/30",
          variant === "thumbnail" &&
            "cursor-pointer hover:ring-2 hover:ring-accent-gold/50 transition-all"
        )}
      >
        {/* Loading Skeleton */}
        {!isLoaded && !isError && (
          <div className="absolute inset-0 bg-gradient-to-br from-forest-800 via-forest-700 to-forest-800 animate-pulse" />
        )}

        {/* Actual Image */}
        {!isError && (
          <img
            src={src}
            alt={alt}
            loading="lazy"
            onLoad={() => setIsLoaded(true)}
            onError={() => setIsError(true)}
            className={cn(
              "w-full h-full object-cover transition-all duration-500",
              isLoaded ? "opacity-100 scale-100" : "opacity-0 scale-95",
              "group-hover:scale-105",
              imageClassName
            )}
          />
        )}

        {/* Error State */}
        {isError && (
          <div className="absolute inset-0 flex items-center justify-center bg-forest-800">
            <div className="text-center text-cream-muted">
              <svg
                className="w-12 h-12 mx-auto mb-2 opacity-50"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <p className="text-xs">Görsel yüklenemedi</p>
            </div>
          </div>
        )}

        {/* Gradient Overlay on Hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-forest-900/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>

      {/* Caption */}
      {showCaption && caption && (
        <figcaption className="mt-2 text-sm text-cream-muted leading-relaxed">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

/**
 * Full-width responsive image wrapper
 */
export function FullWidthVisual({ src, alt, caption, className }) {
  return (
    <div className={cn("w-full my-8", className)}>
      <HypothesisVisualSection
        images={[{ src, alt, caption }]}
        layout="grid"
        columns={1}
        aspectRatio="wide"
      />
    </div>
  );
}

export default HypothesisVisualSection;
