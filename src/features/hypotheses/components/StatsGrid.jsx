import React from "react";
import { cn } from "@/lib/utils";
import { HypothesisStatCard } from "./HypothesisStatCard";

/**
 * Mobile-First Responsive Stats Grid
 *
 * Features:
 * - Adaptive column layout (320px → 768px → 1024px → 1280px)
 * - Auto-fill for dynamic content
 * - Flexible gap spacing
 * - Staggered animations
 * - Touch-optimized for mobile
 *
 * Breakpoint Strategy:
 * - Mobile (320-639px): 1 column, large touch targets
 * - Tablet (640-1023px): 2 columns, balanced layout
 * - Desktop (1024-1279px): 3 columns, standard grid
 * - Wide (1280px+): 4 columns (if cols=4), maximum efficiency
 *
 * Usage:
 * <StatsGrid cols={3} gap="md" animate>
 *   <StatCard />
 *   <StatCard />
 * </StatsGrid>
 */
export function StatsGrid({
  children,
  cols = 3,
  gap = "md",
  animate = true,
  className,
  itemClassName,
}) {
  // Responsive column configurations
  const colClasses = {
    1: "grid-cols-1",
    2: "grid-cols-1 sm:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4",
    auto: "grid-cols-[repeat(auto-fit,minmax(240px,1fr))]", // Auto-responsive
  };

  // Gap configurations - mobile-first
  const gapClasses = {
    sm: "gap-2 sm:gap-3 md:gap-4",
    md: "gap-3 sm:gap-4 md:gap-5 lg:gap-6",
    lg: "gap-4 sm:gap-5 md:gap-6 lg:gap-8",
  };

  return (
    <div
      className={cn(
        "grid w-full",
        colClasses[cols] || colClasses[3],
        gapClasses[gap],
        animate && "stats-grid-animate",
        className
      )}
    >
      {React.Children.map(children, (child, index) => (
        <div
          className={cn(
            // Staggered animation delay
            animate && `animate-fade-in-up`,
            itemClassName
          )}
          style={animate ? { animationDelay: `${index * 100}ms` } : undefined}
        >
          {child}
        </div>
      ))}
    </div>
  );
}

/**
 * Compact Stats Grid (for sidebars, modals)
 */
export function CompactStatsGrid({ children, className }) {
  return (
    <StatsGrid
      cols={2}
      gap="sm"
      animate={false}
      className={cn("mb-4", className)}
    >
      {children}
    </StatsGrid>
  );
}

/**
 * Feature Stats Grid (highlight mode with larger cards)
 */
export function FeatureStatsGrid({ children, className }) {
  return (
    <StatsGrid
      cols={2}
      gap="lg"
      animate={true}
      className={cn("my-8", className)}
      itemClassName="transform transition-transform hover:scale-105"
    >
      {children}
    </StatsGrid>
  );
}

export default StatsGrid;
