import { useState, useEffect, useCallback, useRef } from "react";
import Papa from "papaparse";
import { cleanData } from "../utils/dataCleaner";
import { CSV_FILE } from "../constants";

// ============================================================================
// CONFIGURATION
// ============================================================================

// API URL - Netlify functions path
const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

// Cache Configuration
const SURVEY_DATA_CACHE = "survey_data_cache_v3";
const CACHE_DURATION = 5 * 60 * 1000; // 5 dakika (ms cinsinden)

// ============================================================================
// CACHE UTILITIES
// ============================================================================

/**
 * LocalStorage'dan cache'i okur
 * @returns {{ timestamp: number, data: any[], stats: object } | null}
 */
function readCache() {
  try {
    const cached = localStorage.getItem(SURVEY_DATA_CACHE);
    if (!cached) return null;

    const parsed = JSON.parse(cached);

    // Validate cache structure
    if (!parsed.timestamp || !Array.isArray(parsed.data)) {
      console.warn("[Cache] Geçersiz cache yapısı, temizleniyor...");
      localStorage.removeItem(SURVEY_DATA_CACHE);
      return null;
    }

    return parsed;
  } catch (err) {
    console.warn("[Cache] Okuma hatası:", err.message);
    localStorage.removeItem(SURVEY_DATA_CACHE);
    return null;
  }
}

/**
 * LocalStorage'a cache yazar
 * @param {any[]} data - Survey verileri
 * @param {object} stats - İstatistikler
 * @param {string} source - Veri kaynağı (api/csv)
 */
function writeCache(data, stats, source) {
  try {
    const cacheData = {
      timestamp: Date.now(),
      data,
      stats,
      source,
    };
    localStorage.setItem(SURVEY_DATA_CACHE, JSON.stringify(cacheData));
    console.log("[Cache] ✓ Veri cache'e yazıldı");
  } catch (err) {
    console.warn("[Cache] Yazma hatası:", err.message);
    // Quota exceeded durumunda eski cache'i temizle
    if (err.name === "QuotaExceededError") {
      localStorage.removeItem(SURVEY_DATA_CACHE);
    }
  }
}

/**
 * Cache'in geçerli olup olmadığını kontrol eder
 * @param {number} timestamp - Cache timestamp'i
 * @returns {boolean}
 */
function isCacheValid(timestamp) {
  return Date.now() - timestamp < CACHE_DURATION;
}

/**
 * Cache'i temizler
 */
function clearCache() {
  localStorage.removeItem(SURVEY_DATA_CACHE);
  console.log("[Cache] ✓ Cache temizlendi");
}

// ============================================================================
// MAIN HOOK: useData with Stale-While-Revalidate
// ============================================================================

/**
 * MongoDB API'den veri çeken custom hook
 * Stale-While-Revalidate pattern ile cache yönetimi
 *
 * Features:
 * - İlk yüklemede anında cache'den veri gösterir
 * - Arka planda güncel veriyi çeker
 * - Cache süresi dolmuşsa yeniler
 * - API hatası durumunda stale cache'i korur
 * - Manuel refresh desteği
 */
export function useData() {
  const [data, setData] = useState([]);
  const [stats, setStats] = useState({ total: 0, valid: 0, filtered: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [source, setSource] = useState(null); // "api", "csv", "cache"
  const [isRevalidating, setIsRevalidating] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  // Prevent duplicate fetches
  const isFetchingRef = useRef(false);

  // ===========================================================================
  // CSV Fallback
  // ===========================================================================
  const loadFromCSV = useCallback(async () => {
    console.log("[useData] CSV'den yükleniyor...");

    try {
      const response = await fetch(CSV_FILE);
      const text = await response.text();

      const parsed = Papa.parse(text, {
        header: true,
        skipEmptyLines: true,
        delimiter: ";",
        transformHeader: (h) => h.trim(),
      });

      const totalRows = parsed.data.length;
      const cleaned = cleanData(parsed.data);

      const newStats = {
        total: totalRows,
        valid: cleaned.length,
        filtered: totalRows - cleaned.length,
      };

      setData(cleaned);
      setStats(newStats);
      setSource("csv");
      setLastUpdated(new Date());

      // CSV verisini de cache'le
      writeCache(cleaned, newStats, "csv");

      console.log(`[useData] ✓ CSV'den ${cleaned.length} kayıt yüklendi`);
      return { data: cleaned, stats: newStats };
    } catch (err) {
      console.error("[useData] CSV hatası:", err);
      throw err;
    }
  }, []);

  // ===========================================================================
  // API Fetch
  // ===========================================================================
  const fetchFromAPI = useCallback(async (isBackground = false) => {
    if (isFetchingRef.current && !isBackground) {
      console.log("[useData] Fetch zaten devam ediyor, atlanıyor...");
      return null;
    }

    isFetchingRef.current = true;

    if (!isBackground) {
      setLoading(true);
    } else {
      setIsRevalidating(true);
    }

    try {
      console.log(
        `[useData] API'den yükleniyor... (background: ${isBackground})`
      );

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000); // 15s timeout

      const response = await fetch(`${API_BASE_URL}/responses`, {
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`API hatası: ${response.status}`);
      }

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || "Veri alınamadı");
      }

      const newStats = {
        total: result.count,
        valid: result.count,
        filtered: 0,
      };

      // Update state
      setData(result.data);
      setStats(newStats);
      setSource("api");
      setError(null);
      setLastUpdated(new Date());

      // Update cache
      writeCache(result.data, newStats, "api");

      console.log(`[useData] ✓ API'den ${result.count} kayıt yüklendi`);

      return { data: result.data, stats: newStats };
    } catch (err) {
      // AbortError için özel handling
      if (err.name === "AbortError") {
        console.warn("[useData] API isteği zaman aşımına uğradı");
      } else {
        console.warn("[useData] API erişilemedi:", err.message);
      }

      // Background fetch ise hata fırlatma, sadece log
      if (isBackground) {
        console.log(
          "[useData] Background revalidation başarısız, cache korunuyor"
        );
        return null;
      }

      // İlk yükleme ise CSV fallback dene
      throw err;
    } finally {
      isFetchingRef.current = false;
      setLoading(false);
      setIsRevalidating(false);
    }
  }, []);

  // ===========================================================================
  // Main Load Function with SWR Pattern
  // ===========================================================================
  const loadData = useCallback(
    async (forceRefresh = false) => {
      setError(null);

      // Force refresh - cache'i bypass et
      if (forceRefresh) {
        console.log("[useData] Force refresh tetiklendi");
        try {
          await fetchFromAPI(false);
        } catch (err) {
          // API başarısız, CSV dene
          try {
            await loadFromCSV();
          } catch (csvErr) {
            setError("Veri yüklenemedi. Lütfen daha sonra tekrar deneyin.");
            setLoading(false);
          }
        }
        return;
      }

      // Check cache first
      const cached = readCache();

      if (cached) {
        // Cache var - hemen göster
        console.log("[useData] Cache'den yükleniyor...");
        setData(cached.data);
        setStats(cached.stats);
        setSource("cache");
        setLastUpdated(new Date(cached.timestamp));
        setLoading(false);

        // Cache geçerli mi kontrol et
        if (isCacheValid(cached.timestamp)) {
          console.log("[useData] ✓ Cache geçerli, API sorgusu atlanıyor");
          return;
        }

        // Cache stale - arka planda yenile
        console.log("[useData] Cache eskimiş, arka planda yenileniyor...");
        fetchFromAPI(true).catch(() => {
          // Background fetch başarısız, stale cache korunuyor
          console.log(
            "[useData] Background fetch başarısız, stale cache gösteriliyor"
          );
        });
        return;
      }

      // No cache - fresh fetch
      console.log("[useData] Cache yok, API'den yükleniyor...");
      setLoading(true);

      try {
        await fetchFromAPI(false);
      } catch (err) {
        // API başarısız, CSV fallback
        console.log("[useData] CSV fallback kullanılıyor...");
        try {
          await loadFromCSV();
        } catch (csvErr) {
          setError("Veri yüklenemedi. Lütfen daha sonra tekrar deneyin.");
          setLoading(false);
        }
      }
    },
    [fetchFromAPI, loadFromCSV]
  );

  // ===========================================================================
  // Manual Refresh Function
  // ===========================================================================
  const refreshData = useCallback(() => {
    console.log("[useData] Manuel refresh başlatılıyor...");
    return loadData(true);
  }, [loadData]);

  // ===========================================================================
  // Clear Cache Function
  // ===========================================================================
  const clearDataCache = useCallback(() => {
    clearCache();
    setSource(null);
    setLastUpdated(null);
  }, []);

  // ===========================================================================
  // Initial Load
  // ===========================================================================
  useEffect(() => {
    loadData(false);
  }, [loadData]);

  // ===========================================================================
  // Return Hook Values
  // ===========================================================================
  return {
    // Data
    data,
    stats,

    // Loading states
    loading,
    isRevalidating,

    // Error handling
    error,

    // Metadata
    source,
    lastUpdated,

    // Actions
    refetch: loadData,
    refresh: refreshData,
    clearCache: clearDataCache,

    // Cache info
    isCacheValid: lastUpdated ? isCacheValid(lastUpdated.getTime()) : false,
    cacheAge: lastUpdated
      ? Math.floor((Date.now() - lastUpdated.getTime()) / 1000)
      : null,
  };
}

// ============================================================================
// ADDITIONAL HOOKS WITH CACHING
// ============================================================================

// Cache keys for other hooks
const STATS_CACHE = "api_stats_cache";
const GENDER_STATS_CACHE = "gender_stats_cache";
const CORRELATION_CACHE = "correlation_cache";

/**
 * Generic cache hook factory
 */
function useCachedFetch(cacheKey, fetchUrl, cacheDuration = CACHE_DURATION) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isRevalidating, setIsRevalidating] = useState(false);

  const fetchData = useCallback(
    async (isBackground = false) => {
      if (!isBackground) setLoading(true);
      else setIsRevalidating(true);

      try {
        const response = await fetch(fetchUrl);
        const result = await response.json();

        if (result.success) {
          setData(result.data || result);
          setError(null);

          // Cache'e yaz
          try {
            localStorage.setItem(
              cacheKey,
              JSON.stringify({
                timestamp: Date.now(),
                data: result.data || result,
              })
            );
          } catch (e) {
            console.warn(`[${cacheKey}] Cache yazma hatası`);
          }
        } else {
          throw new Error(result.error);
        }
      } catch (err) {
        if (!isBackground) {
          setError(err.message);
        }
      } finally {
        setLoading(false);
        setIsRevalidating(false);
      }
    },
    [cacheKey, fetchUrl]
  );

  useEffect(() => {
    // Check cache first
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const { timestamp, data: cachedData } = JSON.parse(cached);
        setData(cachedData);
        setLoading(false);

        // Check if stale
        if (Date.now() - timestamp > cacheDuration) {
          fetchData(true); // Background revalidate
        }
        return;
      }
    } catch (e) {
      localStorage.removeItem(cacheKey);
    }

    // No cache, fetch fresh
    fetchData(false);
  }, [cacheKey, cacheDuration, fetchData]);

  return {
    data,
    loading,
    error,
    isRevalidating,
    refetch: () => fetchData(false),
  };
}

/**
 * API'den istatistikleri çeken hook (cached)
 */
export function useAPIStats() {
  const {
    data: stats,
    loading,
    error,
    isRevalidating,
    refetch,
  } = useCachedFetch(STATS_CACHE, `${API_BASE_URL}/stats`);

  return { stats, loading, error, isRevalidating, refetch };
}

/**
 * Cinsiyete göre istatistikleri çeken hook (cached)
 */
export function useGenderStats() {
  const {
    data: genderStats,
    loading,
    error,
    isRevalidating,
    refetch,
  } = useCachedFetch(GENDER_STATS_CACHE, `${API_BASE_URL}/gender-stats`);

  return {
    genderStats: genderStats || [],
    loading,
    error,
    isRevalidating,
    refetch,
  };
}

/**
 * Korelasyon verilerini çeken hook (cached)
 */
export function useCorrelation() {
  const [correlationData, setCorrelationData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isRevalidating, setIsRevalidating] = useState(false);

  const fetchCorrelation = useCallback(async (isBackground = false) => {
    if (!isBackground) setLoading(true);
    else setIsRevalidating(true);

    try {
      const response = await fetch(`${API_BASE_URL}/correlation`);
      const result = await response.json();

      if (result.success) {
        setCorrelationData(result);
        setError(null);

        // Cache'e yaz
        try {
          localStorage.setItem(
            CORRELATION_CACHE,
            JSON.stringify({
              timestamp: Date.now(),
              data: result,
            })
          );
        } catch (e) {
          console.warn("[Correlation] Cache yazma hatası");
        }
      } else {
        throw new Error(result.error);
      }
    } catch (err) {
      if (!isBackground) {
        setError(err.message);
      }
    } finally {
      setLoading(false);
      setIsRevalidating(false);
    }
  }, []);

  useEffect(() => {
    // Check cache first
    try {
      const cached = localStorage.getItem(CORRELATION_CACHE);
      if (cached) {
        const { timestamp, data } = JSON.parse(cached);
        setCorrelationData(data);
        setLoading(false);

        // Check if stale
        if (Date.now() - timestamp > CACHE_DURATION) {
          fetchCorrelation(true);
        }
        return;
      }
    } catch (e) {
      localStorage.removeItem(CORRELATION_CACHE);
    }

    fetchCorrelation(false);
  }, [fetchCorrelation]);

  return {
    correlationData,
    loading,
    error,
    isRevalidating,
    refetch: fetchCorrelation,
  };
}

// ============================================================================
// CACHE MANAGEMENT UTILITIES
// ============================================================================

/**
 * Tüm uygulama cache'lerini temizler
 */
export function clearAllCaches() {
  const cacheKeys = [
    SURVEY_DATA_CACHE,
    STATS_CACHE,
    GENDER_STATS_CACHE,
    CORRELATION_CACHE,
  ];

  cacheKeys.forEach((key) => {
    try {
      localStorage.removeItem(key);
    } catch (e) {
      console.warn(`Cache temizleme hatası: ${key}`);
    }
  });

  console.log("[Cache] ✓ Tüm cache'ler temizlendi");
}

/**
 * Cache durumunu raporlar
 */
export function getCacheStatus() {
  const cacheKeys = [
    { key: SURVEY_DATA_CACHE, name: "Survey Data" },
    { key: STATS_CACHE, name: "API Stats" },
    { key: GENDER_STATS_CACHE, name: "Gender Stats" },
    { key: CORRELATION_CACHE, name: "Correlation" },
  ];

  return cacheKeys.map(({ key, name }) => {
    try {
      const cached = localStorage.getItem(key);
      if (!cached) return { name, status: "empty", age: null };

      const { timestamp } = JSON.parse(cached);
      const ageSeconds = Math.floor((Date.now() - timestamp) / 1000);
      const isValid = ageSeconds < CACHE_DURATION / 1000;

      return {
        name,
        status: isValid ? "valid" : "stale",
        age: ageSeconds,
        ageFormatted:
          ageSeconds < 60
            ? `${ageSeconds}s`
            : `${Math.floor(ageSeconds / 60)}m ${ageSeconds % 60}s`,
      };
    } catch (e) {
      return { name, status: "error", age: null };
    }
  });
}
