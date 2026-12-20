/**
 * Survey Data Store — Google Sheets (CSV) tabanlı veri kaynağı
 *
 * MongoDB yerine veriler doğrudan Google Sheets CSV export'undan,
 * SADECE SUNUCU TARAFINDA çekilir. Sheet URL'i tarayıcıya hiç gönderilmez.
 *
 * KVKK/GDPR:
 * - Ham CSV (Ad Soyad, Zaman damgası, onay vb.) yalnızca bu modülde, bellekte
 *   parse edilir; dışarıya sadece anonim, açıkça eşlenmiş alanlar döner.
 * - Her kayda sıralı bir anonim ID verilir (satır sırası/zaman damgası sızmaz).
 *
 * Önbellek: Warm Lambda'larda CACHE_TTL_MS boyunca bellekte tutulur;
 * eşzamanlı istekler tek bir fetch'i paylaşır.
 *
 * Fallback: Sheets erişilemezse public/assets/data.csv (JASP formatı, anonim).
 *
 * Env (opsiyonel):
 *   SHEETS_CSV_URL      — tam CSV export URL'i (varsayılan: aşağıdaki sheet/gid)
 *   SHEETS_CACHE_TTL_MS — önbellek süresi (varsayılan 5 dk)
 */

import { readFileSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { parseSheetsCSV, parseJaspCSV } from "./sheetParser.js";

const SPREADSHEET_ID = "1OGyYbXNc3nWkFdL-p2ePfOZWGH_GNXl_E0EYKAKOa-E";
const SHEET_GID = "7755403";
const DEFAULT_CSV_URL = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/export?format=csv&gid=${SHEET_GID}`;

const CSV_URL = process.env.SHEETS_CSV_URL || DEFAULT_CSV_URL;
const CACHE_TTL_MS = Number(process.env.SHEETS_CACHE_TTL_MS) || 5 * 60 * 1000;
const FETCH_TIMEOUT_MS = 15000;

let cache = null; // { data, source, fetchedAt }
let inflight = null;

function localCsvCandidates() {
  const here = (() => {
    try {
      return dirname(fileURLToPath(import.meta.url));
    } catch {
      return process.cwd();
    }
  })();
  return [
    join(process.cwd(), "public", "assets", "data.csv"),
    join(here, "..", "..", "..", "public", "assets", "data.csv"),
    join(here, "public", "assets", "data.csv"),
  ];
}

function loadLocalFallback() {
  const path = localCsvCandidates().find((p) => existsSync(p));
  if (!path) throw new Error("Yerel yedek CSV (public/assets/data.csv) bulunamadı");
  return parseJaspCSV(readFileSync(path, "utf-8"));
}

async function fetchSheetDocs() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(CSV_URL, {
      signal: controller.signal,
      redirect: "follow",
    });
    if (!res.ok) throw new Error(`Google Sheets HTTP ${res.status}`);
    const type = res.headers.get("content-type") || "";
    if (!type.includes("text/csv")) {
      // Sheet paylaşıma kapalıysa Google login HTML sayfası döner
      throw new Error("Google Sheets CSV döndürmedi (paylaşım ayarını kontrol edin)");
    }
    const docs = parseSheetsCSV(await res.text());
    if (docs.length === 0) throw new Error("Google Sheets: geçerli kayıt yok");
    return docs;
  } finally {
    clearTimeout(timer);
  }
}

/** Kayıtları anonimleştirir: sıralı ID, zaman alanları çıkarılır */
function anonymize(docs) {
  return docs.map((doc, i) => {
    // eslint-disable-next-line no-unused-vars
    const { importedAt, createdAt, updatedAt, _id, ...rest } = doc;
    return { _id: String(i + 1), ...rest };
  });
}

async function load() {
  try {
    const data = anonymize(await fetchSheetDocs());
    return { data, source: "google_sheets", fetchedAt: Date.now() };
  } catch (error) {
    console.warn(`[surveyStore] Sheets başarısız (${error.message}) → yerel CSV`);
    const data = anonymize(loadLocalFallback());
    return { data, source: "local_csv_fallback", fetchedAt: Date.now() };
  }
}

/**
 * Anonim anket yanıtlarını döndürür (MongoDB `SurveyResponse.find({}).lean()` karşılığı)
 * @param {{force?: boolean}} [opts]
 * @returns {Promise<Object[]>}
 */
export async function getSurveyResponses({ force = false } = {}) {
  return (await getSurveySnapshot({ force })).data;
}

/**
 * Veri + kaynak meta bilgisi
 * @returns {Promise<{data: Object[], source: string, fetchedAt: number}>}
 */
export async function getSurveySnapshot({ force = false } = {}) {
  const fresh = cache && Date.now() - cache.fetchedAt < CACHE_TTL_MS;
  if (fresh && !force) return cache;
  if (!inflight) {
    inflight = load()
      .then((snap) => {
        cache = snap;
        return snap;
      })
      .finally(() => {
        inflight = null;
      });
  }
  return inflight;
}

export function clearSurveyCache() {
  cache = null;
}
