import { useDataFetch } from "@/hooks/useDataFetch";

/**
 * Generic Hypothesis Data Hook - Cache-First Strategy
 *
 * NO NETWORK REQUESTS - Data from Global Store (LocalStorage cache)
 * Instant load on all page navigations
 *
 * All H2-H6 hooks use this cache-first approach
 */
export function useHypothesisData(hypothesisKey) {
  const { data, isLoading, error } = useDataFetch(hypothesisKey);

  // Backend returns data directly (not nested)
  // Just pass it through as-is
  return {
    data: data || null,
    loading: isLoading,
    error,
  };
}

// Specific hooks for each hypothesis
export function useH2Data() {
  return useHypothesisData("h2");
}

export function useH3Data() {
  return useHypothesisData("h3");
}

export function useH4Data() {
  return useHypothesisData("h4");
}

export function useH5Data() {
  return useHypothesisData("h5");
}

export function useH6Data() {
  return useHypothesisData("h6");
}

export default useHypothesisData;
