/**
 * useDataFetch - Custom Hook for Cache-First Data Loading
 *
 * Strategy:
 * 1. Always check cache first (instant load)
 * 2. Network request only if cache is empty/invalid
 * 3. No loading spinners on page transitions
 */

import { useData } from "../contexts/DataContext";

/**
 * Hook for accessing specific data from global store
 * @param {string} dataType - 'generalStats' | 'responses' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
 * @returns {Object} { data, isLoading, error, lastUpdated }
 */
export function useDataFetch(dataType) {
  const context = useData();

  // Map dataType to actual data
  const getData = () => {
    switch (dataType) {
      case "generalStats":
        return context.generalStats;

      case "responses":
        return context.responses;

      case "h1":
      case "h2":
      case "h3":
      case "h4":
      case "h5":
      case "h6":
        return context.hypotheses?.[dataType];

      default:
        console.warn(`Unknown dataType: ${dataType}`);
        return null;
    }
  };

  return {
    data: getData(),
    isLoading: context.isLoading,
    isSyncing: context.isSyncing,
    error: context.error,
    lastUpdated: context.lastUpdated,

    // Actions (exposed for manual operations)
    sync: context.syncWithGoogleSheets,
    refresh: context.fetchFromAPI,
    clearCache: context.clearCache,
  };
}

/**
 * Hook for triggering manual sync
 * @returns {Object} { sync, isSyncing, error }
 */
export function useSync() {
  const { syncWithGoogleSheets, isSyncing, error } = useData();

  return {
    sync: syncWithGoogleSheets,
    isSyncing,
    error,
  };
}

/**
 * Hook for checking cache status
 * @returns {Object} { isCacheValid, lastUpdated, clearCache }
 */
export function useCacheStatus() {
  const { isCacheValid, lastUpdated, clearCache } = useData();

  return {
    isCacheValid,
    lastUpdated,
    clearCache,
  };
}

export default useDataFetch;
