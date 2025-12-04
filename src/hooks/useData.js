import { useState, useEffect, useCallback } from "react";
import Papa from "papaparse";
import { cleanData } from "../utils/dataCleaner";
import { CSV_FILE } from "../constants";

// API URL - Netlify functions path
// Production'da /.netlify/functions/ kullanılır
// Dev'de netlify dev komutu proxy yapar
const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

/**
 * MongoDB API'den veri çeken custom hook
 * API erişilemezse CSV'den yükler (fallback)
 */
export function useData() {
  const [data, setData] = useState([]);
  const [stats, setStats] = useState({ total: 0, valid: 0, filtered: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [source, setSource] = useState(null); // "api" veya "csv"

  // CSV'den veri yükleme (fallback)
  const loadFromCSV = useCallback(() => {
    console.log("[useData] CSV'den yükleniyor...");

    fetch(CSV_FILE)
      .then((r) => r.text())
      .then((text) => {
        const parsed = Papa.parse(text, {
          header: true,
          skipEmptyLines: true,
          delimiter: ";",
          transformHeader: (h) => h.trim(),
        });

        const totalRows = parsed.data.length;
        const cleaned = cleanData(parsed.data);

        setData(cleaned);
        setStats({
          total: totalRows,
          valid: cleaned.length,
          filtered: totalRows - cleaned.length,
        });
        setSource("csv");
        setLoading(false);
      })
      .catch((err) => {
        console.error("[useData] CSV hatası:", err);
        setError(err.message);
        setLoading(false);
      });
  }, []);

  // API'den veri yükleme
  const loadFromAPI = useCallback(async () => {
    console.log("[useData] API'den yükleniyor...");

    try {
      const response = await fetch(`${API_BASE_URL}/responses`);

      if (!response.ok) {
        throw new Error(`API hatası: ${response.status}`);
      }

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || "Veri alınamadı");
      }

      setData(result.data);
      setStats({
        total: result.count,
        valid: result.count,
        filtered: 0,
      });
      setSource("api");
      setLoading(false);
      console.log(`[useData] ✓ API'den ${result.count} kayıt yüklendi`);
    } catch (err) {
      console.warn("[useData] API erişilemedi:", err.message);
      console.log("[useData] CSV fallback kullanılıyor...");
      loadFromCSV();
    }
  }, [loadFromCSV]);

  // Ana veri yükleme fonksiyonu
  const loadData = useCallback(() => {
    setLoading(true);
    setError(null);
    loadFromAPI();
  }, [loadFromAPI]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return { data, stats, loading, error, source, refetch: loadData };
}

/**
 * API'den istatistikleri çeken hook
 */
export function useAPIStats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/stats`);
        const result = await response.json();

        if (result.success) {
          setStats(result.data);
        } else {
          throw new Error(result.error);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return { stats, loading, error };
}

/**
 * Cinsiyete göre istatistikleri çeken hook
 */
export function useGenderStats() {
  const [genderStats, setGenderStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchGenderStats = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/gender-stats`);
        const result = await response.json();

        if (result.success) {
          setGenderStats(result.data);
        } else {
          throw new Error(result.error);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchGenderStats();
  }, []);

  return { genderStats, loading, error };
}

/**
 * Korelasyon verilerini çeken hook
 */
export function useCorrelation() {
  const [correlationData, setCorrelationData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCorrelation = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/correlation`);
        const result = await response.json();

        if (result.success) {
          setCorrelationData(result);
        } else {
          throw new Error(result.error);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCorrelation();
  }, []);

  return { correlationData, loading, error };
}
