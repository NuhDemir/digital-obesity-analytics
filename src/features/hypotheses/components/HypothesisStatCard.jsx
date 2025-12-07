import React from "react";

/**
 * Stat Card Component (Hypothesis-specific)
 * Displays a single statistic with icon
 */
export function HypothesisStatCard({
  icon: Icon,
  label,
  value,
  subtitle,
  className = "",
}) {
  return (
    <div
      className={`bg-forest-700/30 backdrop-blur-sm rounded-lg sm:rounded-xl p-4 sm:p-5 md:p-6 border border-cream-dark/10 transition-all duration-300 hover:bg-forest-700/40 hover:border-accent-teal/20 ${className}`}
    >
      <div className="flex items-start justify-between mb-2 sm:mb-3">
        <div className="p-2 sm:p-2.5 md:p-3 bg-accent-teal/20 rounded-md sm:rounded-lg">
          <Icon className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-accent-teal" />
        </div>
      </div>
      <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold text-cream-light mb-1 leading-tight">
        {value}
      </h3>
      <p className="text-xs sm:text-sm text-cream-dark">{label}</p>
      {subtitle && (
        <p className="text-xs text-cream-dark/70 mt-1 sm:mt-2">{subtitle}</p>
      )}
    </div>
  );
}

export default HypothesisStatCard;
