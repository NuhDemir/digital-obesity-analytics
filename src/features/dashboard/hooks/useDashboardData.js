import { useMemo } from "react";
import { useDataFetch, useSync, useCacheStatus } from "@/hooks";

/**
 * Dashboard Data Hook
 * Cache-first dashboard statistics using global DataContext
 * NO network requests - instant load from localStorage
 */
export function useDashboardData() {
  // Use global cache-first data
  const { data: responsesData, isLoading, error } = useDataFetch("responses");
  const { sync, isSyncing } = useSync();
  const { lastUpdated } = useCacheStatus();

  // Compute stats from cached data
  const stats = useMemo(() => {
    const participants =
      responsesData?.data?.length || responsesData?.count || 0;

    return {
      participants,
      hypotheses: 6,
      questions: 57, // 33 DO + 19 AE + 5 Uyku
    };
  }, [responsesData]);

  // Format last sync time
  const lastSync = useMemo(() => {
    if (!lastUpdated) return null;
    return new Date(lastUpdated).toLocaleTimeString("tr-TR");
  }, [lastUpdated]);

  return {
    stats,
    loading: isLoading,
    syncing: isSyncing,
    lastSync,
    error,
    handleSync: sync,
    refresh: sync, // Same as sync for backward compatibility
  };
}

export default useDashboardData;
