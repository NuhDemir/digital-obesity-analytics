/**
 * ============================================================================
 * DATA CLEANER - Digital Obesity & Academic Procrastination Research
 * ============================================================================
 *
 * Bu modül Google Forms'tan alınan ham CSV verisini temizler:
 * 1. Dikkat kontrolü (attention check) ile geçersiz yanıtları filtreler
 * 2. Ters kodlama (reverse coding) uygular
 * 3. Uyku kalitesi (PSQI) sorularını işler
 * 4. JASP/SPSS için uygun kısa değişken adları oluşturur
 * 5. Toplam skorları hesaplar
 *
 * CSV FORMATI:
 * - Ayırıcı: noktalı virgül (;)
 * - Likert değerler: 1-5 arası sayısal
 * - Dikkat kontrolü: "4" değeri beklenir
 *
 * @author Research Team
 * @version 3.0.0 - Gerçek CSV yapısına uyarlandı
 */

import Papa from "papaparse";

// ============================================================================
// CONFIGURATION
// ============================================================================

/**
 * Likert Ölçeği Haritalama (Türkçe)
 */
const LIKERT_MAP = {
  "Kesinlikle Katılıyorum": 5,
  Katılıyorum: 4,
  Kararsızım: 3,
  Katılmıyorum: 2,
  "Kesinlikle Katılmıyorum": 1,
};

/**
 * PSQI Uyku Kalitesi haritalama
 * Yüksek skor = Kötü uyku kalitesi
 */
const SLEEP_QUALITY_MAP = {
  "Çok iyi": 1,
  "Oldukça iyi": 2,
  "Oldukça kötü": 3,
  "Çok kötü": 4,
};

/**
 * Cinsiyet değerini label'a dönüştürür
 * CSV'de 1=Kadın, 2=Erkek olarak gelir
 * Veya "Kadın", "Erkek" string olarak gelebilir
 */
function getGenderLabel(value) {
  if (typeof value === "string") {
    const lower = value.toLowerCase().trim();
    if (lower === "kadın") return "Kadın";
    if (lower === "erkek") return "Erkek";
  }
  const num = Number(value);
  if (num === 1) return "Kadın";
  if (num === 2) return "Erkek";
  return "Bilinmiyor";
}

// Eski GENDER_MAP referansı için (geriye dönük uyumluluk)
const GENDER_MAP = { 1: "Kadın", 2: "Erkek" };

/**
 * Dikkat kontrolü sorusu (Attention Check)
 * CSV'deki header: Dijital Obezite Ölçeği [Lütfen bu madde için "4" seçeneğini işaretleyiniz.]
 * Beklenen değer: 4 veya "Katılıyorum"
 */
const ATTENTION_CHECK_PATTERN =
  'Lütfen bu madde için "Katılıyorum" seçeneğini işaretleyiniz'; // CSV'de "Katılıyorum" yazıyor olabilir, kontrol et
// CSV'de: "Dijital Obezite Ölçeği [Lütfen bu madde için ""Katılıyorum"" seçeneğini işaretleyiniz.]"
const ATTENTION_CHECK_EXPECTED_VALUE = 4; // "Katılıyorum" -> 4

// ============================================================================
// REVERSE CODING ITEMS - Ters Kodlanacak Maddeler
// ============================================================================

/**
 * Dijital Obezite Ölçeği - Ters Kodlanacak Maddeler
 *
 * ARAŞTIRMACI NOTU:
 * Bu maddeler ölçekte "olumlu" ifadeler içerdiğinden ters kodlanır.
 * Formül: YeniDeğer = 6 - EskiDeğer
 * Örnek: 5 -> 1, 4 -> 2, 3 -> 3, 2 -> 4, 1 -> 5
 */
const DIGITAL_OBESITY_REVERSE_ITEMS = [
  // Madde 20: Uzaklaştırmadan kullanılmalıdır (olumlu ifade)
  "Dijital medya (sosyal medya, e-ticaret siteleri, web siteleri vb.), kişiyi günlük hayattan uzaklaştırmadan kullanılmalıdır.",
  // Madde 21: Mutlu hissederim (olumlu ifade)
  "Dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) vakit geçirmediğimde mutlu hissederim.",
  // Madde 25: Huzursuz hissetmem (olumlu ifade)
  "İnternete erişemezsem (yavaş bağlantı, kesinti vb.) huzursuz hissetmem.",
  // Madde 26: Endişelenmem (olumlu ifade)
  "Dijital cihazların (telefon, bilgisayar, tablet vb.) şarjı bittiğinde endişelenmem.",
  // Madde 29: Hoşlanmam (olumlu ifade)
  "Boş vaktimi dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) geçirmekten hoşlanmam.",
  // Madde 32: Daha az içerik tüketiyorum (olumlu ifade)
  "Dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) giderek daha az içerik tüketiyorum.",
];

/**
 * Akademik Erteleme (Sorumsuzluk) Ölçeği - Ters Kodlanacak Maddeler
 *
 * ARAŞTIRMACI NOTU:
 * Bu madde zamanı planlama becerisi ile ilgili olduğundan
 * (erteleme davranışının tersi), ters kodlanır.
 */
const PROCRASTINATION_REVERSE_ITEMS = [
  "Akademik görevlere ne kadar zaman ayıracağımı önceden planlarım.",
];

// ============================================================================
// COLUMN MAPPING - CSV Header -> Kısa Kod Eşleştirmesi
// ============================================================================

/**
 * CSV sütun başlıklarından kısa değişken adlarına dönüşüm
 * Bu mapping, JASP/SPSS analizi için uygun değişken adları sağlar
 *
 * NOT: CSV'deki header formatı:
 * - "Dijital Obezite Ölçeği [Soru metni]"
 * - "Sorumsuzluk Ölçeği  [Soru metni]"
 */
const COLUMN_MAPPING = {
  // =========================================================================
  // DEMOGRAFİK BİLGİLER
  // =========================================================================
  Cinsiyet: "cinsiyet",
  Yaş: "yas",
  Sınıf: "sinif",
  "Genel Not Ortalaması(AGNO)": "gno",

  // =========================================================================
  // EKRAN SÜRESİ (Özel format: "6:05:00 ÖÖ" gibi)
  // =========================================================================
  "Lütfen şu an telefonunuzun 'Ayarlar > Ekran Süresi' (veya Dijital Denge) kısmına bakınız.":
    "ekran_suresi_raw",

  // =========================================================================
  // DİJİTAL OBEZİTE ÖLÇEĞİ (29 Madde - dikkat kontrolü hariç)
  // =========================================================================
  "Sosyal medyada paylaşımım olumlu bir yorum veya beğeni aldığında kendimi daha iyi hissederim.":
    "do_1",
  "Sosyal medyadaki kendi paylaşımlarımı beğenirim.": "do_2",
  "Sosyal medyada paylaşımlarım beğenildiğinde bu öz saygımı artırır.": "do_3",
  "Sosyal medyada paylaştığım fotoğrafların aldığı beğenileri takip etmekten hoşlanırım.":
    "do_4",
  "Arama motorlarında kendi adımı aratırım.": "do_5",
  "Bir iş üzerinde çalışmayı bıraktığımda dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) vakit geçirmekten hoşlanırım.":
    "do_6",
  "Sosyal medyada paylaştığım fotoğraflara bakmaktan kendimi alamam.": "do_7",
  "Dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) bulunduğumda kendimi iyi hissederim.":
    "do_8",
  "Günlük hayatımı olumsuz etkilemesine rağmen sosyal medyada birkaç saat harcarım.":
    "do_9",
  "Uyanır uyanmaz sosyal medyayı kontrol ederim.": "do_10",
  "Başka insanların sosyal medyada neler yaptığını merak ederim.": "do_11",
  "Ne zaman sıkılsam dijital medyayı (sosyal medya, e-ticaret siteleri, web siteleri vb.) kontrol ederim.":
    "do_12",
  "Günde 2 saatten fazla vaktimi dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) harcarım.":
    "do_13",
  "Sosyal medya hesabımın hacklenebileceği fikri beni tedirgin eder.": "do_14",
  "Günlük aktiviteleri yerine getirmek için dijital medya (sosyal medya, e-ticaret siteleri, web siteleri vb.) kullanımını ertelerim.":
    "do_15",
  "Dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) geçirilen süre bir önceki seferden daha az olmalıdır.":
    "do_16",
  "Dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) vakit geçirmek için daha az uyuyabilirim.":
    "do_17",
  "Dijital medya (sosyal medya, e-ticaret siteleri, web siteleri vb.) olmadan kendimi yalnız hissederim.":
    "do_18",
  "Dijital medya (sosyal medya, e-ticaret siteleri, web siteleri vb.), kişiyi günlük hayattan uzaklaştırmadan kullanılmalıdır.":
    "do_19_R", // TERS KODLAMA
  "Dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) vakit geçirmediğimde mutlu hissederim.":
    "do_20_R", // TERS KODLAMA
  "Sosyal medyada başkalarının paylaşımlarını okuyarak uzun zaman harcarım.":
    "do_21",
  "Dijital medya sayfalarını (sosyal medya, e-ticaret siteleri, web siteleri vb.) sürekli yenilerim.":
    "do_22",
  "Dijital medyayı (sosyal medya, e-ticaret siteleri, web siteleri vb.) kullanmayı bırakmak istememe rağmen bırakamıyorum.":
    "do_23",
  "İnternete erişemezsem (yavaş bağlantı, kesinti vb.) huzursuz hissetmem.":
    "do_24_R", // TERS KODLAMA
  "Dijital cihazların (telefon, bilgisayar, tablet vb.) şarjı bittiğinde endişelenmem.":
    "do_25_R", // TERS KODLAMA
  "Akıllı telefonumu kaybetmekten korkarım.": "do_26",
  "Dijital medya (sosyal medya, e-ticaret siteleri, web siteleri vb.) bilgiye daha kolay ve hızlı erişim sağlar.":
    "do_27",
  "Boş vaktimi dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) geçirmekten hoşlanmam.":
    "do_28_R", // TERS KODLAMA
  "Zaman kavramını umursamadan dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) çok fazla içerik indiririm.":
    "do_29",
  "Günlük aktivitelerimin çoğu dijital medyayı (sosyal medya, e-ticaret siteleri, web siteleri vb.) içerir.":
    "do_30",
  "Dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) giderek daha az içerik tüketiyorum.":
    "do_31_R", // TERS KODLAMA
  "İnternette duyduğum bilgileri araştırır ve doğruluğunu teyit ederim.":
    "do_32",
  "Hasta olduğumu düşündüğümde, hastalığı internette araştırır ve internetten öğrendiğim bilgileri uygularım.":
    "do_33",

  // =========================================================================
  // SORUMSUZLUK (AKADEMİK ERTELEME) ÖLÇEĞİ (19 Madde)
  // =========================================================================
  "Daha önemli bir işim olmamasına rağmen gereksiz yere akademik görevlerimi ertelerim.":
    "ae_1",
  "Plansız biri olduğum için akademik görevlerimi yapmayı son anlara kadar ertelerim.":
    "ae_2",
  "Çalışma motivasyonum düşük olduğu için ödev yapma ve sınavlara hazırlanma gibi görevlerimi yapmayı ertelerim.":
    "ae_3",
  "Gereksiz mazeretlerle sınavlara hazırlanmayı son güne kadar geciktiririm.":
    "ae_4",
  "Beni harekete geçirecek güç olmadığı için akademik görevlerimi yapmayı, başka güne ertelerim.":
    "ae_5",
  "İşlerimi öncelik sırasına göre belirlemediğim için akademik görevlerimi yapmayı son güne bırakırım.":
    "ae_6",
  "Ödev teslim tarihinin yaklaşmasına rağmen ödevlerimi yapma isteğim olmuyor.":
    "ae_7",
  "Akademik görevlerimi yapma isteğim olmadığı için onları yapmayı son anlara bırakırım.":
    "ae_8",
  "Vicdan azabı çeksem de zamanımın çoğunu ders çalışmak yerine keyif verici aktivitelerle geçiririm.":
    "ae_9",
  "Yetersiz güdülenmeden dolayı sınavlara son günlerde çalışırım.": "ae_10",
  "Kendime bu kez ders çalışmaya başlayacağım deyip de yine ders çalışmayan biriyim.":
    "ae_11",
  "Ben bir zaman israfçısıyım.": "ae_12",
  "Çokça çaba harcattıran akademik görevleri yapmayı, son ana bırakırım.":
    "ae_13",
  "Sosyal aktivitelere (film izlemek, gezmek, oyun oynamak vb.) bolca zaman ayırdığım için akademik görevlerimi yapmayı son ana bırakırım.":
    "ae_14",
  "Önemli akademik görevlerimi bile son anlarda yaparım.": "ae_15",
  "Akademik görevlerimi yapmaya başladığımda, kendimi motive edemem.": "ae_16",
  "Başarısız olma kaygısından dolayı ders çalışma ya da sınavlara hazırlanma gibi sorumluluklarımı yapmayı geciktiririm.":
    "ae_17",
  "Sadece ders çalışmaya başlamak bile uzun zamanımı alır.": "ae_18",
  "Akademik görevlere ne kadar zaman ayıracağımı önceden planlarım.": "ae_19_R", // TERS KODLAMA

  // =========================================================================
  // UYKU KALİTESİ (PSQI)
  // =========================================================================
  "Geçen ay geceleri genellikle ne zaman yattınız?": "psqi_yatis_saati",
  "Geçen ay geceleri uykuya dalmanız genellikle ne kadar zaman aldı?":
    "psqi_uyuma_suresi_dk",
  "Geçen ay sabahları genellikle ne zaman kalktınız?": "psqi_kalkis_saati",
  "Geçen ay, geceleri kaç saat gerçekten uyudunuz?": "psqi_uyku_suresi_saat",
  "Geçen ay, uyku kalitenizi tümüyle nasıl değerlendirebilirsiniz?":
    "psqi_genel_kalite",
};

// Ters kodlanacak kısa kodlar listesi
const REVERSE_CODED_ITEMS = [
  "do_19_R",
  "do_20_R",
  "do_24_R",
  "do_25_R",
  "do_28_R",
  "do_31_R",
  "ae_19_R",
];

/**
 * Ekran süresini parse eder (format: "6:05:00 ÖÖ" veya "10:00:00 ÖÖ")
 * @param {string} rawValue - Ham ekran süresi değeri
 * @returns {number|null} - Saat cinsinden ondalık değer
 */
function parseScreenTime(rawValue) {
  if (!rawValue || typeof rawValue !== "string") return null;

  const trimmed = rawValue.trim();

  // "6:05:00 ÖÖ" formatını parse et
  const match = trimmed.match(/(\d{1,2}):(\d{2}):(\d{2})/);
  if (match) {
    const hours = parseInt(match[1], 10);
    const minutes = parseInt(match[2], 10);
    return hours + minutes / 60;
  }

  // Sadece sayı ise direkt döndür
  const num = parseFloat(trimmed.replace(",", "."));
  return isNaN(num) ? null : num;
}

/**
 * Sayısal değere dönüştürür (Likert desteği ile)
 */
function toNumber(value) {
  if (value === null || value === undefined || value === "") return null;

  const str = String(value).trim();

  // Likert kontrolü
  if (LIKERT_MAP[str]) {
    return LIKERT_MAP[str];
  }

  if (
    str === "" ||
    /^(NA|N\/A|null|undefined|-|yok|Bilmiyorum|Ortalamam yok)$/i.test(str)
  ) {
    return null;
  }

  // Türkçe ondalık (virgül) ve nokta desteği
  const normalized = str.replace(",", ".");
  const num = parseFloat(normalized);
  return isNaN(num) ? null : num;
}

/**
 * Uyku kalitesi metnini sayıya dönüştürür
 * @param {string} value
 * @returns {number|null}
 */
function mapSleepQuality(value) {
  if (!value) return null;
  const trimmed = String(value).trim();
  return SLEEP_QUALITY_MAP[trimmed] ?? null;
}

/**
 * Zaman değerini parse eder (format: "1:00:00 ÖÖ", "11:59:00 ÖS")
 * @param {string} value
 * @returns {string|null} - 24 saat formatında saat (örn: "01:00", "23:59")
 */
function parseTime(value) {
  if (!value || typeof value !== "string") return null;

  const trimmed = value.trim();
  const match = trimmed.match(/(\d{1,2}):(\d{2}):(\d{2})\s*(ÖÖ|ÖS)?/i);

  if (!match) return null;

  let hours = parseInt(match[1], 10);
  const minutes = match[2];
  const period = match[4]?.toUpperCase();

  // ÖS (öğleden sonra) ise 12 ekle (12 hariç)
  if (period === "ÖS" && hours !== 12) {
    hours += 12;
  }
  // ÖÖ (öğleden önce) ve 12 ise 0 yap
  if (period === "ÖÖ" && hours === 12) {
    hours = 0;
  }

  return `${hours.toString().padStart(2, "0")}:${minutes}`;
}

/**
 * Ters kodlama uygular (Likert 1-5 için)
 *
 * ARAŞTIRMACI NOTU:
 * Ters kodlama, ölçekte "olumlu" ifadeleri ters çevirmek için kullanılır.
 * Böylece tüm maddelerde yüksek puan = yüksek dijital obezite/erteleme anlamına gelir.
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
function reverseCode(value) {
  if (value === null || value === undefined) return null;
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  if (value < 1 || value > 5) return value; // 1-5 dışındaki değerleri değiştirme
  return 6 - value;
}

/**
 * CSV header'ından soru metnini çıkarır
 * Format: "Dijital Obezite Ölçeği [Soru metni]" -> "Soru metni"
 * @param {string} header
 * @returns {string}
 */
function extractQuestionText(header) {
  const match = header.match(/\[([^\]]+)\]/);
  return match ? match[1].trim() : header.trim();
}

/**
 * Header'ın dikkat kontrolü sorusu olup olmadığını kontrol eder
 * @param {string} header
 * @returns {boolean}
 */
function isAttentionCheckColumn(header) {
  return header.includes(ATTENTION_CHECK_PATTERN);
}

/**
 * Kısa kod bulur
 * @param {string} header - CSV header
 * @returns {string|null}
 */
function getShortCode(header) {
  const questionText = extractQuestionText(header);

  // Mapping'de ara
  if (COLUMN_MAPPING[questionText]) {
    return COLUMN_MAPPING[questionText];
  }

  // Demografik sütunlar için doğrudan header kontrolü
  if (COLUMN_MAPPING[header]) {
    return COLUMN_MAPPING[header];
  }

  // Partial match dene
  for (const [key, code] of Object.entries(COLUMN_MAPPING)) {
    if (questionText.includes(key) || key.includes(questionText)) {
      return code;
    }
  }

  return null;
}

// ============================================================================
// SCORE CALCULATION
// ============================================================================

/**
 * Dijital Obezite toplam skorunu hesaplar
 * do_1 ... do_33 (dikkat kontrolü ve bazı maddeler hariç)
 * @param {Object} row
 * @returns {number|null}
 */
function calculateDigitalObesityScore(row) {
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
 * ae_1 ... ae_19
 * @param {Object} row
 * @returns {number|null}
 */
function calculateProcrastinationScore(row) {
  const aeKeys = Object.keys(row).filter((k) => k.startsWith("ae_"));

  const values = aeKeys
    .map((k) => row[k])
    .filter((v) => typeof v === "number" && !isNaN(v));

  if (values.length === 0) return null;
  return values.reduce((sum, v) => sum + v, 0);
}

// ============================================================================
// SUB-DIMENSION SCORES - Alt Boyut Skorları
// ============================================================================

/**
 * Dijital Obezite Ölçeği Alt Boyutları
 *
 * Kaynak: Ölçek geliştirme çalışması
 * Her alt boyut için ortalama skor hesaplanır (1-5 arası)
 */
const DIGITAL_OBESITY_SUBDIMENSIONS = {
  // Ego Sörfü (Ego Surfing): Maddeler 1-6
  // Kişinin kendisiyle ilgili içerikleri arama ve takip etme davranışı
  ego: { start: 1, end: 6, label: "Ego Sörfü" },

  // Bağımlılık (Dependency): Maddeler 7-14
  // Dijital medyaya bağımlılık belirtileri
  dependency: { start: 7, end: 14, label: "Bağımlılık" },

  // Erişilebilirlik (Accessibility): Maddeler 15-19
  // Sürekli erişim ihtiyacı ve yoksunluk belirtileri
  accessibility: { start: 15, end: 19, label: "Erişilebilirlik" },

  // İçerik Yüklemesi (Content Loading): Maddeler 20-26
  // Aşırı içerik tüketimi ve paylaşımı
  content: { start: 20, end: 26, label: "İçerik Yüklemesi" },

  // Referans (Reference): Maddeler 27-33
  // Dijital medyayı bilgi kaynağı olarak kullanma
  reference: { start: 27, end: 33, label: "Referans" },
};

/**
 * Belirli aralıktaki maddelerin ortalamasını hesaplar
 * @param {Object} row - Veri satırı
 * @param {string} prefix - Madde öneki (örn: "do_")
 * @param {number} start - Başlangıç madde numarası
 * @param {number} end - Bitiş madde numarası
 * @returns {number|null} - Ortalama skor (1-5) veya null
 */
function calculateSubDimensionAverage(row, prefix, start, end) {
  const values = [];

  for (let i = start; i <= end; i++) {
    // Normal ve ters kodlanmış maddeleri kontrol et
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
 * @returns {Object} - Alt boyut skorları
 */
function calculateDigitalObesitySubDimensions(row) {
  return {
    // Ego Sörfü: do_1 - do_6 ortalaması
    sub_ego: calculateSubDimensionAverage(row, "do_", 1, 6),

    // Bağımlılık: do_7 - do_14 ortalaması
    sub_dependency: calculateSubDimensionAverage(row, "do_", 7, 14),

    // Erişilebilirlik: do_15 - do_19 ortalaması
    sub_accessibility: calculateSubDimensionAverage(row, "do_", 15, 19),

    // İçerik Yüklemesi: do_20 - do_26 ortalaması
    sub_content: calculateSubDimensionAverage(row, "do_", 20, 26),

    // Referans: do_27 - do_33 ortalaması
    sub_reference: calculateSubDimensionAverage(row, "do_", 27, 33),
  };
}

// ============================================================================
// MAIN FUNCTIONS
// ============================================================================

/**
 * Ham CSV verisini temizler ve analiz için hazırlar
 *
 * İŞLEM ADIMLARI:
 * 1. Dikkat kontrolü ile geçersiz yanıtları filtrele (değer ≠ 4)
 * 2. Sayısal değerlere dönüştür
 * 3. Ters kodlama uygula (_R ile biten maddeler)
 * 4. Uzun header'ları kısa kodlara çevir
 * 5. Toplam skorları hesapla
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

  // DEBUG: Cinsiyet header ve mapping kontrolü
  const cinsiyetHeader = headers.find((h) => h === "Cinsiyet");
  console.log(`[dataCleaner] Cinsiyet header: "${cinsiyetHeader}"`);
  console.log(
    `[dataCleaner] getShortCode("Cinsiyet"): "${getShortCode("Cinsiyet")}"`
  );
  console.log(`[dataCleaner] GENDER_MAP:`, GENDER_MAP);

  // Dikkat kontrolü sütununu bul
  const attentionCheckHeader = headers.find(isAttentionCheckColumn);
  if (attentionCheckHeader) {
    console.log(`[dataCleaner] ✓ Dikkat kontrolü sütunu bulundu`);
  } else {
    console.warn("[dataCleaner] ⚠ Dikkat kontrolü sorusu bulunamadı!");
  }

  let filteredCount = 0;
  const cleanedData = [];

  for (const row of rawData) {
    // -------------------------------------------------------------------------
    // ADIM 1: DİKKAT KONTROLÜ FİLTRESİ
    // -------------------------------------------------------------------------
    if (attentionCheckHeader) {
      const attentionValue = toNumber(row[attentionCheckHeader]);
      if (attentionValue !== ATTENTION_CHECK_EXPECTED_VALUE) {
        filteredCount++;
        continue; // Bu satırı atla
      }
    }

    // -------------------------------------------------------------------------
    // ADIM 2-4: VERİ DÖNÜŞÜMÜ
    // -------------------------------------------------------------------------
    const cleanedRow = {};

    for (const header of headers) {
      // Dikkat kontrolü sütununu final veriye ekleme
      if (isAttentionCheckColumn(header)) {
        continue;
      }

      const rawValue = row[header];
      const shortCode = getShortCode(header);

      // Kısa kod bulunamadıysa bu sütunu atla (e-posta vb.)
      if (!shortCode) {
        continue;
      }

      let processedValue;

      // Özel işlem gerektiren sütunlar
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
        // Yeni fonksiyon ile label alma (key tipi sorununu önler)
        const genderLabel = getGenderLabel(numVal);
        cleanedRow["cinsiyet_label"] = genderLabel;
        // DEBUG: İlk satır için log
        if (cleanedData.length === 0) {
          console.log(
            `[dataCleaner DEBUG] cinsiyet koşuluna girildi! rawValue="${rawValue}", numVal=${numVal}, genderLabel="${genderLabel}"`
          );
        }
      } else if (["yas", "sinif", "gno"].includes(shortCode)) {
        processedValue = toNumber(rawValue);
      } else {
        // Likert değerleri (zaten sayısal)
        processedValue = toNumber(rawValue);

        // -----------------------------------------------------------------------
        // ADIM 3: TERS KODLAMA
        // -----------------------------------------------------------------------
        if (
          processedValue !== null &&
          REVERSE_CODED_ITEMS.includes(shortCode)
        ) {
          /**
           * ARAŞTIRMACI NOTU:
           * Bu madde ters kodlanıyor çünkü olumlu ifade içeriyor.
           * Örn: "...vakit geçirmediğimde mutlu hissederim" → düşük puan vermek
           * yüksek dijital obezite anlamına gelmeli.
           *
           * Ters kodlama sonrası: 5→1, 4→2, 3→3, 2→4, 1→5
           */
          processedValue = reverseCode(processedValue);
        }
      }

      cleanedRow[shortCode] = processedValue;
    }

    // -------------------------------------------------------------------------
    // ADIM 5: TOPLAM SKORLARI HESAPLA
    // -------------------------------------------------------------------------
    cleanedRow.total_dijital_obezite = calculateDigitalObesityScore(cleanedRow);
    cleanedRow.total_akademik_erteleme =
      calculateProcrastinationScore(cleanedRow);

    // -------------------------------------------------------------------------
    // ADIM 6: ALT BOYUT SKORLARINI HESAPLA
    // -------------------------------------------------------------------------
    const subDimensions = calculateDigitalObesitySubDimensions(cleanedRow);
    Object.assign(cleanedRow, subDimensions);

    // -------------------------------------------------------------------------
    // ADIM 7: UYKU KALİTESİ SKORU (H4 Mediation için)
    // -------------------------------------------------------------------------
    // sleep_score: psqi_genel_kalite değerini kullanır
    // Yüksek skor = Kötü uyku (Dijital Obezite mantığıyla uyumlu)
    // "Çok iyi" -> 1, "Oldukça iyi" -> 2, "Oldukça kötü" -> 3, "Çok kötü" -> 4
    const sleepQuality = cleanedRow.psqi_genel_kalite;
    if (sleepQuality != null && !isNaN(sleepQuality)) {
      cleanedRow.sleep_score = sleepQuality; // Zaten mapSleepQuality ile dönüştürülmüş
    } else {
      cleanedRow.sleep_score = null;
    }

    // -------------------------------------------------------------------------
    // ADIM 8: EKRAN SÜRESİ GRUPLAMA VE POLYNOMIAL TERM (H5 için)
    // -------------------------------------------------------------------------
    const screenTime = cleanedRow.ekran_suresi_saat;
    if (screenTime != null && !isNaN(screenTime)) {
      // Screen time binning
      if (screenTime < 2) {
        cleanedRow.screen_time_group = "0-2 Saat";
        cleanedRow.screen_time_group_order = 1;
      } else if (screenTime < 4) {
        cleanedRow.screen_time_group = "2-4 Saat";
        cleanedRow.screen_time_group_order = 2;
      } else if (screenTime < 6) {
        cleanedRow.screen_time_group = "4-6 Saat";
        cleanedRow.screen_time_group_order = 3;
      } else {
        cleanedRow.screen_time_group = "6+ Saat";
        cleanedRow.screen_time_group_order = 4;
      }
      // Polynomial term for quadratic regression
      cleanedRow.screen_time_squared = screenTime * screenTime;
    } else {
      cleanedRow.screen_time_group = null;
      cleanedRow.screen_time_group_order = null;
      cleanedRow.screen_time_squared = null;
    }

    // -------------------------------------------------------------------------
    // ADIM 9: FoMO SKORU VE GRUPLAMA (H6 Moderation için)
    // -------------------------------------------------------------------------
    // FoMO Proxy Skoru: Kaçırma korkusu ve sürekli kontrol davranışını ölçen maddeler
    // do_11: "Başka insanların sosyal medyada neler yaptığını merak ederim."
    // do_15: "Günlük aktiviteleri yerine getirmek için dijital medya kullanımını ertelerim."
    // do_17: "Dijital medyada vakit geçirmek için daha az uyuyabilirim."
    const fomoItems = [cleanedRow.do_11, cleanedRow.do_15, cleanedRow.do_17];
    const validFomoItems = fomoItems.filter(
      (v) => v != null && !isNaN(v) && typeof v === "number"
    );

    if (validFomoItems.length >= 2) {
      // En az 2 madde geçerliyse hesapla
      const fomoSum = validFomoItems.reduce((sum, v) => sum + v, 0);
      cleanedRow.fomo_score = fomoSum / validFomoItems.length;

      // FoMO Gruplama: > 3.5 = Yüksek FoMO (Kaygılı), <= 3.5 = Düşük FoMO (Rahat)
      if (cleanedRow.fomo_score > 3.5) {
        cleanedRow.fomo_group = "Yüksek FoMO (Kaygılı)";
      } else {
        cleanedRow.fomo_group = "Düşük FoMO (Rahat)";
      }
    } else {
      cleanedRow.fomo_score = null;
      cleanedRow.fomo_group = null;
    }

    cleanedData.push(cleanedRow);
  }

  console.log(`[dataCleaner] ✓ İşlem tamamlandı:`);
  console.log(`  - Toplam satır: ${rawData.length}`);
  console.log(`  - Geçerli yanıt: ${cleanedData.length}`);
  console.log(`  - Filtrelenen (dikkat kontrolü): ${filteredCount}`);

  return cleanedData;
}

/**
 * CSV metnini parse edip temizler
 * NOT: Bu CSV noktalı virgül (;) ayırıcı kullanıyor
 *
 * @param {string} csvText - Ham CSV içeriği
 * @returns {Array<Object>}
 */
export function parseAndCleanCSV(csvText) {
  const parsed = Papa.parse(csvText, {
    header: true,
    skipEmptyLines: true,
    delimiter: "", // Auto-detect delimiter
    transformHeader: (h) => h.trim(),
  });

  if (parsed.errors.length > 0) {
    console.warn("[dataCleaner] CSV parse hataları:", parsed.errors);
  }

  console.log(`[dataCleaner] CSV parse edildi: ${parsed.data.length} satır`);

  return cleanData(parsed.data);
}

/**
 * Legacy uyumluluk
 * @deprecated cleanData kullanın
 */
export function cleanDataFromCSV(rows) {
  return cleanData(rows);
}

/**
 * Legacy uyumluluk
 * @deprecated parseAndCleanCSV kullanın
 */
export function parseAndCleanCSVText(csvText) {
  return parseAndCleanCSV(csvText);
}

// ============================================================================
// EXPORTS
// ============================================================================

export default {
  cleanData,
  parseAndCleanCSV,
  cleanDataFromCSV,
  parseAndCleanCSVText,
  // Constants (araştırmacılar için)
  SLEEP_QUALITY_MAP,
  COLUMN_MAPPING,
  REVERSE_CODED_ITEMS,
  DIGITAL_OBESITY_REVERSE_ITEMS,
  PROCRASTINATION_REVERSE_ITEMS,
  DIGITAL_OBESITY_SUBDIMENSIONS,
};

// ============================================================================
// USAGE EXAMPLE / KULLANIM ÖRNEĞİ
// ============================================================================
/*
import { parseAndCleanCSV } from './utils/dataCleaner'

// CSV dosyasını fetch et ve temizle
fetch('/Dijital Alışkanlıklar ve Akademik Yaşam Araştırması  (Yanıtlar).csv')
  .then(res => res.text())
  .then(csvText => {
    const cleanedData = parseAndCleanCSV(csvText)
    
    // Artık cleanedData içinde:
    // - do_1 ... do_33 (Dijital Obezite maddeleri, ters kodlama uygulanmış)
    // - ae_1 ... ae_19 (Akademik Erteleme maddeleri, ters kodlama uygulanmış)
    // - psqi_* alanları
    // - cinsiyet, yas, sinif, gno
    // - ekran_suresi_saat
    // - total_dijital_obezite
    // - total_akademik_erteleme
    
    console.log('Temiz veri:', cleanedData)
    console.log('İlk katılımcı:', cleanedData[0])
  })
*/
