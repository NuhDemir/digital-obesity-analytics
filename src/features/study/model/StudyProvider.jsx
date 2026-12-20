import React, { createContext, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fetchDashboard } from "../api/studyApi";
import { readCache, writeCache, clearCache } from "../lib/studyCache";
import { computeStudy } from "../lib/computeStudy";

export const StudyContext = createContext(null);

/**
 * Veriyi bir kez yükler (önce tarayıcı önbelleği, sonra API), türetilmiş
 * istatistikleri bir kez hesaplar ve alt bileşenlere dağıtır.
 */
export function StudyProvider({ children }) {
  const [payload, setPayload] = useState(() => readCache());
  const [status, setStatus] = useState(() => (readCache() ? "ready" : "loading"));
  const [error, setError] = useState(null);
  const inflight = useRef(null);

  const load = useCallback(async ({ fresh = false } = {}) => {
    inflight.current?.abort();
    const ctrl = new AbortController();
    inflight.current = ctrl;
    setStatus(fresh ? "syncing" : "loading");
    setError(null);
    try {
      const next = await fetchDashboard({ fresh, signal: ctrl.signal });
      writeCache(next);
      setPayload(next);
      setStatus("ready");
      return { success: true };
    } catch (e) {
      if (e.name === "AbortError") return { success: false, error: "İptal edildi" };
      setError(e.message);
      setStatus("error");
      return { success: false, error: e.message };
    }
  }, []);

  const refresh = useCallback(() => {
    clearCache();
    return load({ fresh: true });
  }, [load]);

  useEffect(() => {
    if (!payload) load();
    return () => inflight.current?.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const study = useMemo(() => computeStudy(payload?.rows, payload?.hypotheses), [payload]);

  const value = useMemo(
    () => ({
      study,
      isLoading: !study && status === "loading",
      isSyncing: status === "syncing",
      error: !study ? error : null,
      syncError: study ? error : null,
      fetchedAt: payload?.fetchedAt ?? null,
      retry: () => load(),
      refresh,
    }),
    [study, status, error, payload, load, refresh]
  );

  return <StudyContext.Provider value={value}>{children}</StudyContext.Provider>;
}
