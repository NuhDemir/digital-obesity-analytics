/**
 * Cache Manager Service
 * LocalStorage based caching for survey data
 */

import { CACHE_CONFIG } from "@/config";

/**
 * Cache Manager
 */
export const CacheManager = {
  /**
   * Cache'den veri okur
   */
  get(key) {
    try {
      const cacheKey = `${CACHE_CONFIG.KEY}_${key}`;
      const cached = localStorage.getItem(cacheKey);

      if (!cached) return null;

      const { timestamp, data } = JSON.parse(cached);
      const isExpired = Date.now() - timestamp > CACHE_CONFIG.DURATION;

      if (isExpired) {
        this.clear(key);
        return null;
      }

      return data;
    } catch (error) {
      console.error("[CacheManager] Read error:", error);
      return null;
    }
  },

  /**
   * Cache'e veri yazar
   */
  set(key, data) {
    try {
      const cacheKey = `${CACHE_CONFIG.KEY}_${key}`;
      const cacheEntry = {
        timestamp: Date.now(),
        data,
      };
      localStorage.setItem(cacheKey, JSON.stringify(cacheEntry));
    } catch (error) {
      console.error("[CacheManager] Write error:", error);
    }
  },

  /**
   * Cache'i temizler
   */
  clear(key) {
    const cacheKey = `${CACHE_CONFIG.KEY}_${key}`;
    localStorage.removeItem(cacheKey);
  },

  /**
   * Tüm cache'i temizler
   */
  clearAll() {
    const keys = Object.keys(localStorage);
    keys.forEach((key) => {
      if (key.startsWith(CACHE_CONFIG.KEY)) {
        localStorage.removeItem(key);
      }
    });
  },
};

export default CacheManager;
