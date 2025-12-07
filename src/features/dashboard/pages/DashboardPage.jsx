import React from "react";
import { Navbar } from "@/components/layout";
import { useDashboardData } from "../hooks/useDashboardData";
import { HeroContent, HeroStats, HeroVisual } from "../components";
import DashboardExtraVisuals from "../components/DashboardExtraVisuals";

/**
 * Dashboard Page (formerly Home)
 * Hero section with statistics and visual elements
 * Max 200 lines as per refactoring plan
 */
export function DashboardPage() {
  const { stats, loading, syncing, lastSync, error, handleSync } =
    useDashboardData();

  return (
    <div className="min-h-screen gradient-forest relative overflow-hidden">
      {/* Navbar */}
      <Navbar />
      {/* Ekstra Parallax ve Animasyonlar */}
      <DashboardExtraVisuals />

      {/* Hero Section */}
      <section className="hero-section pt-20">
        {/* Spotlight Effect */}
        <div className="hero-spotlight" />

        <div className="container mx-auto px-6 md:px-12 lg:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center min-h-[calc(100vh-5rem)]">
            {/* Left Content */}
            <div>
              <HeroContent />
              <HeroStats
                stats={stats}
                loading={loading}
                syncing={syncing}
                lastSync={lastSync}
                onSync={handleSync}
              />
            </div>

            {/* Right Content - Visual Element */}
            <HeroVisual />
          </div>
        </div>

        {/* Page Indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
          <div className="page-indicator">
            <span className="page-dot active" />
            <span className="page-dot" />
            <span className="page-dot" />
          </div>
        </div>
      </section>
    </div>
  );
}

export default DashboardPage;
