/**
 * Attention Check Module
 * Dikkat kontrolü ile geçersiz yanıtları filtreler
 */

/**
 * Dikkat kontrolü sorusu pattern'i
 */
export const ATTENTION_CHECK_PATTERN =
  'Lütfen bu madde için "Katılıyorum" seçeneğini işaretleyiniz';

export const ATTENTION_CHECK_EXPECTED_VALUE = 4; // "Katılıyorum" -> 4

/**
 * Header'ın dikkat kontrolü sorusu olup olmadığını kontrol eder
 * @param {string} header - CSV header
 * @returns {boolean}
 */
export function isAttentionCheckColumn(header) {
  return header.includes(ATTENTION_CHECK_PATTERN);
}

/**
 * Dikkat kontrolünden geçen yanıtları filtreler
 * @param {Array<Object>} rawData - Ham veri
 * @param {string} attentionCheckHeader - Dikkat kontrolü sütun başlığı
 * @param {Function} toNumber - Sayıya dönüştürme fonksiyonu
 * @returns {{filtered: Array<Object>, removedCount: number}}
 */
export function filterInvalidResponses(
  rawData,
  attentionCheckHeader,
  toNumber
) {
  if (!attentionCheckHeader) {
    console.warn("[attention-check] Dikkat kontrolü sütunu bulunamadı");
    return { filtered: rawData, removedCount: 0 };
  }

  const filtered = [];
  let removedCount = 0;

  for (const row of rawData) {
    const attentionValue = toNumber(row[attentionCheckHeader]);
    if (attentionValue !== ATTENTION_CHECK_EXPECTED_VALUE) {
      removedCount++;
      continue;
    }
    filtered.push(row);
  }

  return { filtered, removedCount };
}

/**
 * Filtreleme istatistiklerini döndürür
 * @param {number} original - Orijinal veri sayısı
 * @param {number} filtered - Filtrelenmiş veri sayısı
 * @returns {Object}
 */
export function getFilterStats(original, filtered) {
  return {
    original,
    filtered,
    removed: original - filtered,
    passRate: ((filtered / original) * 100).toFixed(1) + "%",
  };
}
