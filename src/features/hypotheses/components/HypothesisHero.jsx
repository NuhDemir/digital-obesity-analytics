import React from "react";

/**
 * Hypothesis Hero Banner Component
 * Modular hero section with visual banner
 */
export function HypothesisHero({ imageUrl, alt, title }) {
  return (
    <div className="relative mb-8 rounded-2xl overflow-hidden border border-cream-dark/20 group">
      {/* Background glow effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-forest-600/50 to-forest-800/50 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      {/* Image */}
      <img
        src={imageUrl}
        alt={alt}
        className="w-full h-64 object-cover transition-transform duration-700 group-hover:scale-105"
      />

      {/* Overlay gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-forest-900/80 via-forest-900/20 to-transparent" />

      {/* Title overlay (optional) */}
      {title && (
        <div className="absolute bottom-6 left-6 right-6">
          <h2 className="text-3xl md:text-4xl font-bold text-cream-light drop-shadow-lg">
            {title}
          </h2>
        </div>
      )}
    </div>
  );
}

export default HypothesisHero;
