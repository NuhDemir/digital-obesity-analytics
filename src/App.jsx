import React from "react";

// Hooks
import { useData, useTheme, useStatistics } from "./hooks";

// Layout Components
import { Header, Footer, LoadingSpinner } from "./components/layout";

// Section Components
import {
  DataQualityBanner,
  StatsSection,
  ChartsSection,
  HeatmapSection,
  SummaryTable,
} from "./components/sections";

/**
 * Ana Dashboard Bileşeni
 * Design Pattern: Container/Presentational Pattern
 * - App.jsx container olarak davranır (veri ve state yönetimi)
 * - Alt bileşenler presentational olarak davranır (görüntüleme)
 */
export default function App() {
  // Custom hooks ile state yönetimi
  const { data, stats, loading, refetch } = useData();
  const { darkMode, toggleTheme } = useTheme();
  const {
    avgDigitalObesity,
    avgProcrastination,
    avgScreenTime,
    avgSleepQuality,
    genderCounts,
    digitalObesityKeys,
    procrastinationKeys,
    minMax,
  } = useStatistics(data);

  // Loading state
  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen bg-background transition-theme">
      {/* Header */}
      <Header
        darkMode={darkMode}
        onToggleTheme={toggleTheme}
        onRefresh={refetch}
      />

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Stats Overview */}
        <StatsSection
          stats={stats}
          avgDigitalObesity={avgDigitalObesity}
          avgProcrastination={avgProcrastination}
          avgScreenTime={avgScreenTime}
        />

        {/* Data Quality Banner */}
        <DataQualityBanner valid={stats.valid} filtered={stats.filtered} />

        {/* Charts Section */}
        <ChartsSection data={data} genderCounts={genderCounts} />

        {/* Heatmap Section */}
        <HeatmapSection
          data={data}
          digitalObesityKeys={digitalObesityKeys}
          procrastinationKeys={procrastinationKeys}
        />

        {/* Summary Statistics Table */}
        <SummaryTable
          avgDigitalObesity={avgDigitalObesity}
          avgProcrastination={avgProcrastination}
          avgSleepQuality={avgSleepQuality}
          avgScreenTime={avgScreenTime}
          minMax={minMax}
        />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
