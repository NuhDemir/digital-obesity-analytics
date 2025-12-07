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
 * - Color variants support
 *
 * Usage:
 * <HypothesisCard
 *   image="/assets/hypotesis/h1.png"
 *   title="H1: Korelasyon Analizi"
 *   description="Dijital obezite ve akademik erteleme ilişkisi"
 *   variant="default|compact|feature"
 *   orientation="vertical|horizontal"
 *   color="from-emerald-500/20 to-teal-500/20"
 *   borderColor="border-emerald-400/30"
 * />
 */
export function HypothesisCard({
  image,
  title,
  description,
  children,
  variant = "default",
  orientation = "vertical",
  color,
  borderColor,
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
        "group relative overflow-hidden transition-all duration-500",
        "rounded-2xl border backdrop-blur-md",
        // Default background if no color provided
        !color && "bg-forest-800/40 border-forest-700/30",
        // Custom color gradient background
        color && `bg-gradient-to-br ${color}`,
        borderColor && `border ${borderColor}`,
        // Hover effects
        "hover:shadow-2xl hover:shadow-black/20",
        "hover:-translate-y-1 hover:scale-[1.01]",
        // Layout
        isHorizontal
          ? "flex flex-col md:flex-row gap-4 md:gap-6"
          : "flex flex-col h-full",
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
          "relative overflow-hidden",
          // Responsive sizing
          isHorizontal
            ? "w-full md:w-2/5 lg:w-1/3 flex-shrink-0 rounded-t-2xl md:rounded-l-2xl md:rounded-tr-none"
            : "w-full rounded-t-2xl",
          isCompact ? "aspect-video" : "aspect-[16/10]",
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
            "transition-transform duration-700 ease-out",
            "group-hover:scale-110",
            // Overlay gradient
            "brightness-90 group-hover:brightness-100"
          )}
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-forest-900/90 via-forest-900/20 to-transparent opacity-80 group-hover:opacity-60 transition-opacity duration-500" />

        {/* Feature Badge */}
        {isFeature && (
          <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-accent-gold/90 backdrop-blur-sm shadow-lg">
            <span className="text-xs font-bold text-forest-900 uppercase tracking-wider">
              Öne Çıkan
            </span>
          </div>
        )}
      </div>

      {/* Content Section */}
      <div
        className={cn(
          "flex flex-col p-5 sm:p-6",
          isHorizontal ? "flex-1 justify-center" : "flex-1",
          contentClassName
        )}
      >
        {/* Title */}
        <h3
          className={cn(
            "font-heading text-cream-light mb-3 leading-tight",
            "transition-colors duration-300 group-hover:text-white",
            isCompact ? "text-lg md:text-xl" : "text-xl md:text-2xl"
          )}
        >
          {title}
        </h3>

        {/* Description */}
        {description && (
          <p
            className={cn(
              "text-cream-muted leading-relaxed mb-6 line-clamp-3",
              isCompact ? "text-sm" : "text-sm sm:text-base"
            )}
          >
            {description}
          </p>
        )}

        {/* Children (Stats, Buttons, etc.) */}
        {children && <div className="mt-auto w-full">{children}</div>}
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
