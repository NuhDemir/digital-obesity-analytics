/**
 * CRITICAL: DataContext - Single Fetch Architecture
 *
 * PRODUCTION FIX: Eliminates "Connection Storm" ETIMEOUT errors
 *
 * ARCHITECTURE:
 * - SINGLE API call to /dashboard-init (BFF pattern)
 * - localStorage cache-first strategy
 * - NO parallel requests to MongoDB
 * - Components are PRESENTATIONAL ONLY (receive data from context)
 *
 * FLOW:
 * 1. Check localStorage cache
 * 2. If valid → Load instantly
 * 3. If invalid → Fetch /dashboard-init ONCE
 * 4. Cache result, distribute to components
 */

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";

const DataContext = createContext(null);

// LocalStorage Keys
const STORAGE_KEYS = {
  DASHBOARD_DATA: "dashboard_data_v2", // v2 for new architecture
  LAST_UPDATED: "last_updated",
  VERSION: "app_version",
};

const CURRENT_VERSION = "2.0.0"; // Breaking change: Single fetch architecture
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

export function DataProvider({ children }) {
  const [data, setData] = useState({
    generalStats: null,
    responses: null,
    hypotheses: {
      h1: null,
      h2: null,
      h3: null,
      h4: null,
      h5: null,
      h6: null,
    },
    lastUpdated: null,
    isLoading: false,
    isSyncing: false,
    error: null,
  });

  // LocalStorage Helpers
  const getFromCache = useCallback((key) => {
    try {
      const cached = localStorage.getItem(key);
      return cached ? JSON.parse(cached) : null;
    } catch (error) {
      console.error(`[Cache] Read error for ${key}:`, error);
      return null;
    }
  }, []);

  const setToCache = useCallback((key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      console.log(`[Cache] ✓ Saved ${key}`);
    } catch (error) {
      console.error(`[Cache] Write error for ${key}:`, error);
    }
  }, []);

  const clearCache = useCallback(() => {
    Object.values(STORAGE_KEYS).forEach((key) => {
      localStorage.removeItem(key);
    });
    console.log("[Cache] ✓ Cleared all cache");
  }, []);

  // Cache validation
  const isCacheValid = useCallback(() => {
    const lastUpdated = getFromCache(STORAGE_KEYS.LAST_UPDATED);
    const version = getFromCache(STORAGE_KEYS.VERSION);

    if (!lastUpdated || version !== CURRENT_VERSION) {
      console.log("[Cache] Invalid: Version mismatch or no timestamp");
      return false;
    }

    const cacheAge = Date.now() - new Date(lastUpdated).getTime();
    const isValid = cacheAge < CACHE_DURATION;

    console.log(
      `[Cache] Age: ${Math.round(cacheAge / 1000 / 60)}min, Valid: ${isValid}`
    );
    return isValid;
  }, [getFromCache]);

  // Load from cache
  const loadFromCache = useCallback(() => {
    console.log("[Cache] 📂 Loading from localStorage...");

    const cachedData = getFromCache(STORAGE_KEYS.DASHBOARD_DATA);
    const lastUpdated = getFromCache(STORAGE_KEYS.LAST_UPDATED);

    if (!cachedData) {
      console.log("[Cache] ✗ No cached data found");
      return false;
    }

    setData((prev) => ({
      ...prev,
      generalStats: cachedData.generalStats,
      responses: cachedData.responses,
      hypotheses: cachedData.hypotheses || {
        h1: null,
        h2: null,
        h3: null,
        h4: null,
        h5: null,
        h6: null,
      },
      lastUpdated,
      isLoading: false,
    }));

    console.log("[Cache] ✓ Loaded from cache (instant)");
    return true;
  }, [getFromCache]);

  // CRITICAL: Single Fetch from /dashboard-init
  const fetchFromAPI = useCallback(async () => {
    console.log("[API] 🌐 Fetching from /dashboard-init (SINGLE REQUEST)...");
    setData((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const startTime = Date.now();

      // SINGLE REQUEST - No parallel calls to MongoDB
      const response = await fetch("/.netlify/functions/dashboard-init");

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      const duration = Date.now() - startTime;

      if (!result.success) {
        throw new Error(result.error || "Dashboard init failed");
      }

      console.log(`[API] ✓ Received data in ${duration}ms`);

      // Extract data from BFF response
      const newData = {
        generalStats: result.data.generalStats,
        responses: result.data.responses,
        hypotheses: result.data.hypotheses,
        lastUpdated: result.meta.timestamp,
      };

      // CACHE EVERYTHING
      setToCache(STORAGE_KEYS.DASHBOARD_DATA, newData);
      setToCache(STORAGE_KEYS.LAST_UPDATED, newData.lastUpdated);
      setToCache(STORAGE_KEYS.VERSION, CURRENT_VERSION);

      setData((prev) => ({
        ...prev,
        ...newData,
        isLoading: false,
        error: null,
      }));

      console.log("[API] ✓ Data cached and ready");
      return true;
    } catch (error) {
      console.error("[API] ✗ Fetch failed:", error);
      setData((prev) => ({
        ...prev,
        isLoading: false,
        error: error.message,
      }));
      return false;
    }
  }, [setToCache]);

  // Sync with Google Sheets (Manual only)
  const syncWithGoogleSheets = useCallback(async () => {
    console.log("[Sync] 🔄 Starting Google Sheets sync...");
    setData((prev) => ({ ...prev, isSyncing: true, error: null }));

    try {
      // Step 1: Sync Sheets → MongoDB
      const syncResponse = await fetch("/.netlify/functions/sync-sheets", {
        method: "POST",
      });

      const syncResult = await syncResponse.json();

      if (!syncResult.success) {
        throw new Error(syncResult.error || "Sync failed");
      }

      console.log("[Sync] ✓ Google Sheets → MongoDB complete");

      // Step 2: Fetch fresh data from MongoDB via /dashboard-init
      clearCache(); // Invalidate old cache
      const fetchSuccess = await fetchFromAPI();

      setData((prev) => ({ ...prev, isSyncing: false }));

      if (fetchSuccess) {
        console.log("[Sync] ✓ Complete - Fresh data loaded");
        return { success: true, message: syncResult.message };
      } else {
        throw new Error("Failed to fetch data after sync");
      }
    } catch (error) {
      console.error("[Sync] ✗ Error:", error);
      setData((prev) => ({
        ...prev,
        isSyncing: false,
        error: error.message,
      }));
      return { success: false, error: error.message };
    }
  }, [clearCache, fetchFromAPI]);

  // CRITICAL: Initial load on mount
  useEffect(() => {
    const initializeData = async () => {
      console.log("[Init] 🚀 Initializing dashboard...");

      // STEP 1: Check cache first
      if (isCacheValid()) {
        const loaded = loadFromCache();
        if (loaded) {
          console.log("[Init] ✓ Loaded from cache (0ms)");
          return; // STOP HERE - No network request
        }
      }

      // STEP 2: Cache invalid/empty - SINGLE fetch from /dashboard-init
      console.log("[Init] ⚠️ Cache invalid/empty - fetching from API");
      await fetchFromAPI(); // ONLY ONE REQUEST
    };

    initializeData();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // Empty deps - only run ONCE on mount

  const value = {
    // Data
    ...data,

    // Actions
    syncWithGoogleSheets,
    fetchFromAPI,
    clearCache,

    // Utilities
    isCacheValid: isCacheValid(),
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

// Custom hook
export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error("useData must be used within DataProvider");
  }
  return context;
}

export default DataContext;
