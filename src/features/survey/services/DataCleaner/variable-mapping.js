/**
 * Variable Mapping Module
 * CSV headers'ı kısa değişken kodlarına dönüştürür
 */

/**
 * Likert Ölçeği Haritalama
 */
export const LIKERT_MAP = {
  "Kesinlikle Katılıyorum": 5,
  Katılıyorum: 4,
  Kararsızım: 3,
  Katılmıyorum: 2,
  "Kesinlikle Katılmıyorum": 1,
};

/**
 * PSQI Uyku Kalitesi Haritalama
 */
export const SLEEP_QUALITY_MAP = {
  "Çok iyi": 1,
  "Oldukça iyi": 2,
  "Oldukça kötü": 3,
  "Çok kötü": 4,
};

/**
 * Cinsiyet değerini label'a dönüştürür
 */
export function getGenderLabel(value) {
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

/**
 * CSV Header -> Kısa Kod Mapping (tüm 200+ sütun için)
 */
export const COLUMN_MAPPING = {
  // Demografik
  Cinsiyet: "cinsiyet",
  Yaş: "yas",
  Sınıf: "sinif",
  "Genel Not Ortalaması(AGNO)": "gno",

  // Ekran Süresi
  "Lütfen şu an telefonunuzun 'Ayarlar > Ekran Süresi' (veya Dijital Denge) kısmına bakınız.":
    "ekran_suresi_raw",

  // Dijital Obezite (33 madde)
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
    "do_19_R",
  "Dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) vakit geçirmediğimde mutlu hissederim.":
    "do_20_R",
  "Sosyal medyada başkalarının paylaşımlarını okuyarak uzun zaman harcarım.":
    "do_21",
  "Dijital medya sayfalarını (sosyal medya, e-ticaret siteleri, web siteleri vb.) sürekli yenilerim.":
    "do_22",
  "Dijital medyayı (sosyal medya, e-ticaret siteleri, web siteleri vb.) kullanmayı bırakmak istememe rağmen bırakamıyorum.":
    "do_23",
  "İnternete erişemezsem (yavaş bağlantı, kesinti vb.) huzursuz hissetmem.":
    "do_24_R",
  "Dijital cihazların (telefon, bilgisayar, tablet vb.) şarjı bittiğinde endişelenmem.":
    "do_25_R",
  "Akıllı telefonumu kaybetmekten korkarım.": "do_26",
  "Dijital medya (sosyal medya, e-ticaret siteleri, web siteleri vb.) bilgiye daha kolay ve hızlı erişim sağlar.":
    "do_27",
  "Boş vaktimi dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) geçirmekten hoşlanmam.":
    "do_28_R",
  "Zaman kavramını umursamadan dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) çok fazla içerik indiririm.":
    "do_29",
  "Günlük aktivitelerimin çoğu dijital medyayı (sosyal medya, e-ticaret siteleri, web siteleri vb.) içerir.":
    "do_30",
  "Dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) giderek daha az içerik tüketiyorum.":
    "do_31_R",
  "İnternette duyduğum bilgileri araştırır ve doğruluğunu teyit ederim.":
    "do_32",
  "Hasta olduğumu düşündüğümde, hastalığı internette araştırır ve internetten öğrendiğim bilgileri uygularım.":
    "do_33",

  // Akademik Erteleme (19 madde)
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
  "Akademik görevlere ne kadar zaman ayıracağımı önceden planlarım.": "ae_19_R",

  // PSQI
  "Geçen ay geceleri genellikle ne zaman yattınız?": "psqi_yatis_saati",
  "Geçen ay geceleri uykuya dalmanız genellikle ne kadar zaman aldı?":
    "psqi_uyuma_suresi_dk",
  "Geçen ay sabahları genellikle ne zaman kalktınız?": "psqi_kalkis_saati",
  "Geçen ay, geceleri kaç saat gerçekten uyudunuz?": "psqi_uyku_suresi_saat",
  "Geçen ay, uyku kalitenizi tümüyle nasıl değerlendirebilirsiniz?":
    "psqi_genel_kalite",
};

/**
 * CSV header'dan soru metnini çıkarır
 */
export function extractQuestionText(header) {
  const match = header.match(/\[([^\]]+)\]/);
  return match ? match[1].trim() : header.trim();
}

/**
 * Kısa kod bulur
 */
export function getShortCode(header) {
  const questionText = extractQuestionText(header);

  if (COLUMN_MAPPING[questionText]) {
    return COLUMN_MAPPING[questionText];
  }

  if (COLUMN_MAPPING[header]) {
    return COLUMN_MAPPING[header];
  }

  for (const [key, code] of Object.entries(COLUMN_MAPPING)) {
    if (questionText.includes(key) || key.includes(questionText)) {
      return code;
    }
  }

  return null;
}

/**
 * Sayısal değere dönüştürür
 */
export function toNumber(value) {
  if (value === null || value === undefined || value === "") return null;

  const str = String(value).trim();

  if (LIKERT_MAP[str]) return LIKERT_MAP[str];

  if (/^(NA|N\/A|null|undefined|-|yok|Bilmiyorum|Ortalamam yok)$/i.test(str)) {
    return null;
  }

  const normalized = str.replace(",", ".");
  const num = parseFloat(normalized);
  return isNaN(num) ? null : num;
}

/**
 * Ekran süresini parse eder
 */
export function parseScreenTime(rawValue) {
  if (!rawValue || typeof rawValue !== "string") return null;

  const trimmed = rawValue.trim();
  const match = trimmed.match(/(\d{1,2}):(\d{2}):(\d{2})/);

  if (match) {
    const hours = parseInt(match[1], 10);
    const minutes = parseInt(match[2], 10);
    return hours + minutes / 60;
  }

  const num = parseFloat(trimmed.replace(",", "."));
  return isNaN(num) ? null : num;
}

/**
 * Zaman değerini parse eder
 */
export function parseTime(value) {
  if (!value || typeof value !== "string") return null;

  const trimmed = value.trim();
  const match = trimmed.match(/(\d{1,2}):(\d{2}):(\d{2})\s*(ÖÖ|ÖS)?/i);

  if (!match) return null;

  let hours = parseInt(match[1], 10);
  const minutes = match[2];
  const period = match[4]?.toUpperCase();

  if (period === "ÖS" && hours !== 12) hours += 12;
  if (period === "ÖÖ" && hours === 12) hours = 0;

  return `${hours.toString().padStart(2, "0")}:${minutes}`;
}

/**
 * Uyku kalitesi metnini sayıya dönüştürür
 */
export function mapSleepQuality(value) {
  if (!value) return null;
  const trimmed = String(value).trim();
  return SLEEP_QUALITY_MAP[trimmed] ?? null;
}
