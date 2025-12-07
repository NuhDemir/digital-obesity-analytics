/**
 * Reverse Coding Module
 * Ters kodlama işlemleri
 */

/**
 * Dijital Obezite Ölçeği - Ters Kodlanacak Maddeler
 * Bu maddeler "olumlu" ifadeler içerdiğinden ters kodlanır
 */
export const DIGITAL_OBESITY_REVERSE_ITEMS = [
  "Dijital medya (sosyal medya, e-ticaret siteleri, web siteleri vb.), kişiyi günlük hayattan uzaklaştırmadan kullanılmalıdır.",
  "Dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) vakit geçirmediğimde mutlu hissederim.",
  "İnternete erişemezsem (yavaş bağlantı, kesinti vb.) huzursuz hissetmem.",
  "Dijital cihazların (telefon, bilgisayar, tablet vb.) şarjı bittiğinde endişelenmem.",
  "Boş vaktimi dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) geçirmekten hoşlanmam.",
  "Dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) giderek daha az içerik tüketiyorum.",
];

/**
 * Akademik Erteleme Ölçeği - Ters Kodlanacak Maddeler
 */
export const PROCRASTINATION_REVERSE_ITEMS = [
  "Akademik görevlere ne kadar zaman ayıracağımı önceden planlarım.",
];

/**
 * Ters kodlanacak kısa kodlar listesi
 */
export const REVERSE_CODED_ITEMS = [
  "do_19_R",
  "do_20_R",
  "do_24_R",
  "do_25_R",
  "do_28_R",
  "do_31_R",
  "ae_19_R",
];

/**
 * Ters kodlama uygular (Likert 1-5 için)
 *
 * Formül: YeniDeğer = 6 - EskiDeğer
 * - 1 → 5 (Kesinlikle Katılmıyorum → en yüksek)
 * - 2 → 4
 * - 3 → 3 (değişmez)
 * - 4 → 2
 * - 5 → 1 (Kesinlikle Katılıyorum → en düşük)
 *
 * @param {number} value - Orijinal değer (1-5)
 * @returns {number|null}
 */
export function reverseCode(value) {
  if (value === null || value === undefined) return null;
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  if (value < 1 || value > 5) return value;
  return 6 - value;
}

/**
 * Bir değişkenin ters kodlanması gerekip gerekmediğini kontrol eder
 * @param {string} shortCode - Değişken kısa kodu
 * @returns {boolean}
 */
export function shouldReverseCode(shortCode) {
  return REVERSE_CODED_ITEMS.includes(shortCode);
}

/**
 * Veri satırındaki ters kodlanacak tüm değerleri işler
 * @param {Object} row - Veri satırı
 * @returns {Object} - İşlenmiş veri satırı
 */
export function applyReverseCoding(row) {
  const processed = { ...row };

  for (const key of Object.keys(processed)) {
    if (shouldReverseCode(key) && typeof processed[key] === "number") {
      processed[key] = reverseCode(processed[key]);
    }
  }

  return processed;
}
