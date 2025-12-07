import React from "react";
import { cn } from "@/lib/utils";

/**
 * Responsive Hypothesis Card Component
 *
 * Features:
 * - Mobile-first responsive design
 * - Glass morphism effect
 * - Image lazy loading
 * - Hover animations
 * - Flexible layout (horizontal/vertical)
 *
 * Usage:
 * <HypothesisCard
 *   image="/assets/hypotesis/h1.png"
 *   title="H1: Korelasyon Analizi"
 *   description="Dijital obezite ve akademik erteleme ilişkisi"
 *   variant="default|compact|feature"
 *   orientation="vertical|horizontal"
 * />
 */
export function HypothesisCard({
  image,
  title,
  description,
  children,
  variant = "default",
  orientation = "vertical",
  className,
  imageClassName,
  contentClassName,
  onClick,
}) {
  const isHorizontal = orientation === "horizontal";
  const isCompact = variant === "compact";
  const isFeature = variant === "feature";

  return (
    <div
      onClick={onClick}
      className={cn(
        // Base styles
        "h1-card group relative overflow-hidden transition-all duration-300",
        // Hover effects
        "hover:shadow-2xl hover:shadow-accent-gold/10",
        "hover:-translate-y-1",
        // Layout
        isHorizontal
          ? "flex flex-col md:flex-row gap-4 md:gap-6"
          : "flex flex-col",
        // Interactive
        onClick && "cursor-pointer",
        // Feature variant
        isFeature && "border-2 border-accent-gold/30",
        className
      )}
    >
      {/* Image Section */}
      <div
        className={cn(
          "relative overflow-hidden rounded-lg",
          // Responsive sizing
          isHorizontal ? "w-full md:w-2/5 lg:w-1/3 flex-shrink-0" : "w-full",
          isCompact ? "aspect-video" : "aspect-[4/3]",
          // Feature variant
          isFeature &&
            "ring-2 ring-accent-gold/20 ring-offset-2 ring-offset-forest-900",
          imageClassName
        )}
      >
        {/* Image */}
        <img
          src={image}
          alt={title}
          loading="lazy"
          className={cn(
            "w-full h-full object-cover",
            "transition-transform duration-500",
            "group-hover:scale-110",
            // Overlay gradient
            "brightness-90 group-hover:brightness-100"
          )}
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-forest-900/80 via-forest-900/20 to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />

        {/* Feature Badge */}
        {isFeature && (
          <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-accent-gold/90 backdrop-blur-sm">
            <span className="text-xs font-semibold text-forest-900">
              Featured
            </span>
          </div>
        )}
      </div>

      {/* Content Section */}
      <div
        className={cn(
          "flex flex-col",
          isHorizontal ? "flex-1 justify-center" : "mt-4",
          contentClassName
        )}
      >
        {/* Title */}
        <h3
          className={cn(
            "font-heading text-cream-light mb-2",
            "transition-colors group-hover:text-accent-gold",
            isCompact ? "text-lg md:text-xl" : "text-xl md:text-2xl lg:text-3xl"
          )}
        >
          {title}
        </h3>

        {/* Description */}
        {description && (
          <p
            className={cn(
              "text-cream-muted leading-relaxed mb-4",
              isCompact ? "text-sm" : "text-base"
            )}
          >
            {description}
          </p>
        )}

        {/* Children (Stats, Buttons, etc.) */}
        {children && <div className="mt-auto">{children}</div>}
      </div>
    </div>
  );
}

/**
 * Hypothesis Image Gallery
 * Grid layout for multiple hypothesis cards
 */
export function HypothesisGallery({ children, columns = 3, className }) {
  return (
    <div
      className={cn(
        "grid gap-4 md:gap-6",
        // Responsive columns
        columns === 1 && "grid-cols-1",
        columns === 2 && "grid-cols-1 md:grid-cols-2",
        columns === 3 && "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
        columns === 4 &&
          "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
        className
      )}
    >
      {children}
    </div>
  );
}

export default HypothesisCard;
