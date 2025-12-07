/**
 * Data Cleaner - Main Orchestrator
 * 864 satırlık monolitik dosyanın yerini alan modüler orchestrator
 */

import Papa from "papaparse";
import {
  isAttentionCheckColumn,
  filterInvalidResponses,
} from "./attention-check";
import { shouldReverseCode, reverseCode } from "./reverse-coding";
import {
  calculateDigitalObesityScore,
  calculateProcrastinationScore,
  calculateDigitalObesitySubDimensions,
  calculateFoMOScore,
  categorizeScreenTime,
} from "./score-calculation";
import {
  getShortCode,
  toNumber,
  parseScreenTime,
  parseTime,
  mapSleepQuality,
  getGenderLabel,
} from "./variable-mapping";

/**
 * Ham CSV verisini temizler ve analiz için hazırlar
 *
 * @param {Array<Object>} rawData - PapaParse'dan gelen ham veri
 * @returns {Array<Object>} - Temizlenmiş veri
 */
export function cleanData(rawData) {
  if (!rawData || !rawData.length) {
    console.warn("[dataCleaner] Boş veya geçersiz veri");
    return [];
  }

  const headers = Object.keys(rawData[0]);
  console.log(`[dataCleaner] ${rawData.length} satır işleniyor...`);
  console.log(`[dataCleaner] ${headers.length} sütun bulundu`);

  // Dikkat kontrolü sütununu bul
  const attentionCheckHeader = headers.find(isAttentionCheckColumn);

  if (attentionCheckHeader) {
    console.log("[dataCleaner] ✓ Dikkat kontrolü sütunu bulundu");
  } else {
    console.warn("[dataCleaner] ⚠ Dikkat kontrolü sorusu bulunamadı!");
  }

  // Dikkat kontrolü ile filtrele
  const { filtered, removedCount } = filterInvalidResponses(
    rawData,
    attentionCheckHeader,
    toNumber
  );

  const cleanedData = [];

  for (const row of filtered) {
    const cleanedRow = {};

    // Tüm sütunları işle
    for (const header of headers) {
      if (isAttentionCheckColumn(header)) continue;

      const rawValue = row[header];
      const shortCode = getShortCode(header);

      if (!shortCode) continue;

      let processedValue;

      // Özel işlemler
      if (shortCode === "ekran_suresi_raw") {
        processedValue = parseScreenTime(rawValue);
        cleanedRow["ekran_suresi_saat"] = processedValue;
        continue;
      }

      if (shortCode === "psqi_genel_kalite") {
        processedValue = mapSleepQuality(rawValue);
      } else if (shortCode.includes("psqi_") && shortCode.includes("saat")) {
        processedValue = parseTime(rawValue);
      } else if (shortCode === "psqi_uyuma_suresi_dk") {
        processedValue = toNumber(rawValue);
      } else if (shortCode === "psqi_uyku_suresi_saat") {
        processedValue = toNumber(rawValue);
      } else if (shortCode === "cinsiyet") {
        const numVal = toNumber(rawValue);
        processedValue = numVal;
        cleanedRow["cinsiyet_label"] = getGenderLabel(numVal);
      } else if (["yas", "sinif", "gno"].includes(shortCode)) {
        processedValue = toNumber(rawValue);
      } else {
        processedValue = toNumber(rawValue);

        // Ters kodlama
        if (processedValue !== null && shouldReverseCode(shortCode)) {
          processedValue = reverseCode(processedValue);
        }
      }

      cleanedRow[shortCode] = processedValue;
    }

    // Toplam skorları hesapla
    cleanedRow.total_dijital_obezite = calculateDigitalObesityScore(cleanedRow);
    cleanedRow.total_akademik_erteleme =
      calculateProcrastinationScore(cleanedRow);

    // Alt boyut skorları
    const subDimensions = calculateDigitalObesitySubDimensions(cleanedRow);
    Object.assign(cleanedRow, subDimensions);

    // Uyku skoru
    const sleepQuality = cleanedRow.psqi_genel_kalite;
    if (sleepQuality != null && !isNaN(sleepQuality)) {
      cleanedRow.sleep_score = sleepQuality;
    } else {
      cleanedRow.sleep_score = null;
    }

    // Ekran süresi gruplama
    const screenTime = cleanedRow.ekran_suresi_saat;
    const screenTimeCategories = categorizeScreenTime(screenTime);
    Object.assign(cleanedRow, screenTimeCategories);

    // FoMO skoru
    const fomoData = calculateFoMOScore(cleanedRow);
    Object.assign(cleanedRow, fomoData);

    cleanedData.push(cleanedRow);
  }

  console.log("[dataCleaner] ✓ İşlem tamamlandı:");
  console.log(`  - Toplam satır: ${rawData.length}`);
  console.log(`  - Geçerli yanıt: ${cleanedData.length}`);
  console.log(`  - Filtrelenen: ${removedCount}`);

  return cleanedData;
}

/**
 * CSV metnini parse edip temizler
 * @param {string} csvText - Ham CSV içeriği
 * @returns {Array<Object>}
 */
export function parseAndCleanCSV(csvText) {
  const parsed = Papa.parse(csvText, {
    header: true,
    skipEmptyLines: true,
    delimiter: "",
    transformHeader: (h) => h.trim(),
  });

  if (parsed.errors.length > 0) {
    console.warn("[dataCleaner] CSV parse hataları:", parsed.errors);
  }

  console.log(`[dataCleaner] CSV parse edildi: ${parsed.data.length} satır`);

  return cleanData(parsed.data);
}

// Legacy uyumluluk
export function cleanDataFromCSV(rows) {
  return cleanData(rows);
}

export function parseAndCleanCSVText(csvText) {
  return parseAndCleanCSV(csvText);
}

// Default export
export default {
  cleanData,
  parseAndCleanCSV,
  cleanDataFromCSV,
  parseAndCleanCSVText,
};
