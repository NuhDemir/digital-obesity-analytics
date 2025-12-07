/**
 * Score Calculation Module
 * Toplam ve alt boyut skorlarını hesaplar
 */

/**
 * Dijital Obezite Ölçeği Alt Boyutları
 * Her alt boyut için ortalama skor hesaplanır (1-5 arası)
 */
export const DIGITAL_OBESITY_SUBDIMENSIONS = {
  ego: { start: 1, end: 6, label: "Ego Sörfü" },
  dependency: { start: 7, end: 14, label: "Bağımlılık" },
  accessibility: { start: 15, end: 19, label: "Erişilebilirlik" },
  content: { start: 20, end: 26, label: "İçerik Yüklemesi" },
  reference: { start: 27, end: 33, label: "Referans" },
};

/**
 * Dijital Obezite toplam skorunu hesaplar
 * @param {Object} row - Veri satırı
 * @returns {number|null}
 */
export function calculateDigitalObesityScore(row) {
  const doKeys = Object.keys(row).filter(
    (k) => k.startsWith("do_") && k !== "do_attention"
  );

  const values = doKeys
    .map((k) => row[k])
    .filter((v) => typeof v === "number" && !isNaN(v));

  if (values.length === 0) return null;
  return values.reduce((sum, v) => sum + v, 0);
}

/**
 * Akademik Erteleme toplam skorunu hesaplar
 * @param {Object} row - Veri satırı
 * @returns {number|null}
 */
export function calculateProcrastinationScore(row) {
  const aeKeys = Object.keys(row).filter((k) => k.startsWith("ae_"));

  const values = aeKeys
    .map((k) => row[k])
    .filter((v) => typeof v === "number" && !isNaN(v));

  if (values.length === 0) return null;
  return values.reduce((sum, v) => sum + v, 0);
}

/**
 * Belirli aralıktaki maddelerin ortalamasını hesaplar
 * @param {Object} row - Veri satırı
 * @param {string} prefix - Madde öneki (örn: "do_")
 * @param {number} start - Başlangıç madde numarası
 * @param {number} end - Bitiş madde numarası
 * @returns {number|null}
 */
export function calculateSubDimensionAverage(row, prefix, start, end) {
  const values = [];

  for (let i = start; i <= end; i++) {
    const normalKey = `${prefix}${i}`;
    const reverseKey = `${prefix}${i}_R`;

    let value = row[normalKey];
    if (value === undefined || value === null) {
      value = row[reverseKey];
    }

    if (typeof value === "number" && !isNaN(value)) {
      values.push(value);
    }
  }

  if (values.length === 0) return null;

  const sum = values.reduce((a, b) => a + b, 0);
  return parseFloat((sum / values.length).toFixed(3));
}

/**
 * Tüm Dijital Obezite alt boyut skorlarını hesaplar
 * @param {Object} row - Veri satırı
 * @returns {Object}
 */
export function calculateDigitalObesitySubDimensions(row) {
  return {
    sub_ego: calculateSubDimensionAverage(row, "do_", 1, 6),
    sub_dependency: calculateSubDimensionAverage(row, "do_", 7, 14),
    sub_accessibility: calculateSubDimensionAverage(row, "do_", 15, 19),
    sub_content: calculateSubDimensionAverage(row, "do_", 20, 26),
    sub_reference: calculateSubDimensionAverage(row, "do_", 27, 33),
  };
}

/**
 * FoMO (Fear of Missing Out) skorunu hesaplar
 * @param {Object} row - Veri satırı
 * @returns {{fomo_score: number|null, fomo_group: string|null}}
 */
export function calculateFoMOScore(row) {
  const fomoItems = [row.do_11, row.do_15, row.do_17];
  const validFomoItems = fomoItems.filter(
    (v) => v != null && !isNaN(v) && typeof v === "number"
  );

  if (validFomoItems.length >= 2) {
    const fomoSum = validFomoItems.reduce((sum, v) => sum + v, 0);
    const fomo_score = fomoSum / validFomoItems.length;
    const fomo_group =
      fomo_score > 3.5 ? "Yüksek FoMO (Kaygılı)" : "Düşük FoMO (Rahat)";

    return { fomo_score, fomo_group };
  }

  return { fomo_score: null, fomo_group: null };
}

/**
 * Ekran süresi gruplarını belirler
 * @param {number} screenTime - Saat cinsinden ekran süresi
 * @returns {{screen_time_group: string|null, screen_time_group_order: number|null, screen_time_squared: number|null}}
 */
export function categorizeScreenTime(screenTime) {
  if (screenTime == null || isNaN(screenTime)) {
    return {
      screen_time_group: null,
      screen_time_group_order: null,
      screen_time_squared: null,
    };
  }

  let group, order;
  if (screenTime < 2) {
    group = "0-2 Saat";
    order = 1;
  } else if (screenTime < 4) {
    group = "2-4 Saat";
    order = 2;
  } else if (screenTime < 6) {
    group = "4-6 Saat";
    order = 3;
  } else {
    group = "6+ Saat";
    order = 4;
  }

  return {
    screen_time_group: group,
    screen_time_group_order: order,
    screen_time_squared: screenTime * screenTime,
  };
}
