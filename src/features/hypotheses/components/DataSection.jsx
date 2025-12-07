import React from "react";
import { cn } from "@/lib/utils";

/**
 * Data Section Component
 * Wrapper for data visualizations and tables
 */
export function DataSection({
  title,
  description,
  children,
  className,
  headerAction,
}) {
  return (
    <div
      className={cn(
        "bg-forest-700/20 backdrop-blur-sm rounded-xl p-6 border border-cream-dark/10 mb-8",
        className
      )}
    >
      {(title || description || headerAction) && (
        <div className="flex items-start justify-between mb-6">
          <div>
            {title && (
              <h3 className="text-xl font-bold text-cream-light mb-2">
                {title}
              </h3>
            )}
            {description && (
              <p className="text-sm text-cream-dark/70">{description}</p>
            )}
          </div>
          {headerAction && <div className="ml-4">{headerAction}</div>}
        </div>
      )}
      {children}
    </div>
  );
}

export default DataSection;
