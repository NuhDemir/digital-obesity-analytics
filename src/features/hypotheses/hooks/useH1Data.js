import { useDataFetch } from "@/hooks/useDataFetch";

/**
 * H1 Correlation Data Hook - Cache-First Strategy
 *
 * NO NETWORK REQUESTS - Data from Global Store (LocalStorage cache)
 * Instant load on page navigation
 */
export function useH1Data() {
  const { data, isLoading, error } = useDataFetch("h1");

  // Backend returns data directly (not nested in .data)
  // Format: { correlation, isSignificant, n, pValue, dataPoints, ... }
  const transformedData = data
    ? {
        correlation: data.correlation,
        isSignificant: data.isSignificant,
        n: data.n,
        pValue: data.pValue,
        rSquared: data.rSquared,
        dataPoints: data.dataPoints || [],
      }
    : null;

  return {
    data: transformedData,
    loading: isLoading,
    error,
  };
}

export default useH1Data;
