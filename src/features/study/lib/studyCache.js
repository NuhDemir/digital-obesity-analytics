/** Tarayıcı önbelleği: yalnızca anonim veriyi tutar, sürüm değişince geçersizleşir. */
const KEY = "dijital-obezite:study";
const VERSION = 3;
const TTL = 6 * 60 * 60 * 1000;

export function readCache() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const c = JSON.parse(raw);
    if (c.v !== VERSION || Date.now() - c.savedAt > TTL) return null;
    return c.payload;
  } catch {
    return null;
  }
}

export function writeCache(payload) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ v: VERSION, savedAt: Date.now(), payload }));
  } catch {
    /* kota dolu ya da gizli mod: önbelleksiz devam */
  }
}

export function clearCache() {
  try {
    localStorage.removeItem(KEY);
    ["dashboard_data_v2", "last_updated", "app_version"].forEach((k) => localStorage.removeItem(k));
  } catch {
    /* yok say */
  }
}
