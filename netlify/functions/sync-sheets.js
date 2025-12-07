/**
 * Netlify Function: Google Sheets Sync Webhook
 *
 * Bu endpoint Google Sheets'ten veri çekip MongoDB'yi günceller.
 * survey_data_jasp.csv formatında dönüşüm yapar (convertCSV.js mantığı).
 *
 * FALLBACK: Google Sheets timeout olursa public/assets/data.csv kullanılır.
 *
 * Kullanım:
 *   GET/POST /.netlify/functions/sync-sheets
 *   POST /.netlify/functions/sync-sheets?secret=YOUR_SECRET
 */

import { MongoClient } from "mongodb";
import { readFileSync } from "fs";
import { join } from "path";

// ============================================================================
// CONFIGURATION
// ============================================================================

const SPREADSHEET_ID = "1OGyYbXNc3nWkFdL-p2ePfOZWGH_GNXl_E0EYKAKOa-E";
const SHEET_NAME = "Form Yanıtları 1";
const SHEETS_CSV_URL = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(
  SHEET_NAME
)}`;

// MongoDB bağlantısı
let cachedClient = null;

async function connectToDatabase() {
  if (cachedClient) {
    return cachedClient;
  }
  const client = new MongoClient(process.env.MONGODB_URI);
  await client.connect();
  cachedClient = client;
  return client;
}

// ============================================================================
// HELPER FUNCTIONS (convertCSV.js'den)
// ============================================================================

const SCREEN_TIME_PATTERN = /Ekran Süresi|Dijital Denge|Son 7 gün/;

const DEMOGRAPHIC_MAPPING = {
  Cinsiyet: "Cinsiyet",
  Yaş: "Yas",
  Sınıf: "Sinif",
  "Genel Not Ortalaması(AGNO)": "GNO",
};

// ============================================================================
// GDPR/KVKK - PII ALANLARI (Kişisel Veri - Atlanacaklar)
// ============================================================================
const PII_PATTERNS = [
  /zaman damgası/i,
  /timestamp/i,
  /ad\s*soyad/i,
  /e-posta/i,
  /email/i,
  /gönüllü olarak katıldığımı/i,
  /onay/i,
];

function isPIIColumn(header) {
  return PII_PATTERNS.some((pattern) => pattern.test(header));
}

// ============================================================================
// LİKERT METİN -> SAYI DÖNÜŞÜMÜ
// ============================================================================
const LIKERT_TEXT_MAP = {
  "kesinlikle katılmıyorum": 1,
  katılmıyorum: 2,
  kararsızım: 3,
  katılıyorum: 4,
  "kesinlikle katılıyorum": 5,
};

function parseLikertText(value) {
  if (!value) return null;
  const str = String(value).trim();

  // Zaten sayı mı?
  const num = parseInt(str);
  if (!isNaN(num) && num >= 1 && num <= 5) return num;

  // Metin ise dönüştür
  const normalized = str.toLowerCase().trim();
  for (const [text, val] of Object.entries(LIKERT_TEXT_MAP)) {
    if (normalized.includes(text) || normalized === text) {
      return val;
    }
  }
  return null;
}

// ============================================================================
// TERS KODLAMA (Reverse Coding) - NewValue = 6 - OldValue
// ============================================================================
// Dijital Obezite ters maddeler (soru içeriğine göre index)
// Dijital Obezite ters maddeler (1-indexed, dikkat kontrolü dahil sayımda)
// 18: "günlük hayattan uzaklaştırmadan kullanılmalıdır"
// 19: "vakit geçirmediğimde mutlu hissederim"
// 23: "erişemezsem huzursuz hissetmem" (24 - dikkat kontrolü hariç)
// 24: "şarjı bittiğinde endişelenmem" (25 - dikkat kontrolü hariç)
// 27: "boş vaktimi... geçirmekten hoşlanmam" (28 - dikkat kontrolü hariç)
// 30: "giderek daha az içerik tüketiyorum" (31 - dikkat kontrolü hariç)
const DO_REVERSE_ITEMS = [18, 19, 23, 24, 27, 30];

// Akademik Erteleme ters madde (1-indexed)
// 19: "önceden planlarım"
const AE_REVERSE_ITEMS = [19];

function applyReverseCoding(value) {
  if (value === null || value === undefined) return null;
  return 6 - value; // 5->1, 4->2, 3->3, 2->4, 1->5
}

// Multiline CSV desteği ile tam CSV parse
function parseCSV(csvText) {
  const rows = [];
  let currentRow = [];
  let currentCell = "";
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const char = csvText[i];
    const nextChar = csvText[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        currentCell += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      currentRow.push(currentCell.trim());
      currentCell = "";
    } else if (
      (char === "\n" || (char === "\r" && nextChar === "\n")) &&
      !inQuotes
    ) {
      currentRow.push(currentCell.trim());
      if (currentRow.some((cell) => cell !== "")) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentCell = "";
      if (char === "\r") i++;
    } else if (char !== "\r") {
      currentCell += char;
    }
  }

  if (currentCell || currentRow.length > 0) {
    currentRow.push(currentCell.trim());
    if (currentRow.some((cell) => cell !== "")) {
      rows.push(currentRow);
    }
  }

  return rows;
}

function toNumber(value) {
  if (value === null || value === undefined || value === "") return null;
  const str = String(value).trim();
  if (str === "" || /^(NA|N\/A|null|undefined|-|yok|Bilmiyorum)$/i.test(str)) {
    return null;
  }
  const normalized = str.replace(",", ".");
  const num = parseFloat(normalized);
  return isNaN(num) ? null : num;
}

function parseEkranSuresi(value) {
  if (!value) return null;
  const str = String(value).trim();
  const match = str.match(/(\d+):(\d+)/);
  if (match) {
    const hours = parseInt(match[1]);
    const minutes = parseInt(match[2]);
    return Math.round((hours + minutes / 60) * 100) / 100;
  }
  return toNumber(str);
}

// ============================================================================
// UYKU KALİTESİ (PSQI) - Yüksek Puan = Kötü Uyku
// ============================================================================
function parseUykuKalitesi(value) {
  if (!value) return null;
  const str = String(value).trim().toLowerCase();

  // PSQI Skorlaması: Çok İyi = 1 (en iyi), Çok Kötü = 4 (en kötü)
  const mapping = {
    "çok iyi": 1,
    "cok iyi": 1,
    "oldukça iyi": 2,
    "oldukca iyi": 2,
    "oldukça kötü": 3,
    "oldukca kotu": 3,
    "çok kötü": 4,
    "cok kotu": 4,
  };

  for (const [key, val] of Object.entries(mapping)) {
    if (str.includes(key)) return val;
  }
  return toNumber(value);
}

function parseLikert(value) {
  if (!value) return null;
  const num = parseInt(String(value).trim());
  if (!isNaN(num) && num >= 1 && num <= 5) return num;
  return null;
}

function parseCinsiyet(value) {
  const str = String(value).trim();
  if (str === "1") return { num: 1, label: "Kadın" };
  if (str === "2") return { num: 2, label: "Erkek" };
  if (
    str.toLowerCase().includes("kadın") ||
    str.toLowerCase().includes("kadin")
  ) {
    return { num: 1, label: "Kadın" };
  }
  if (str.toLowerCase().includes("erkek")) {
    return { num: 2, label: "Erkek" };
  }
  return { num: null, label: null };
}

function parseSinif(value) {
  const str = String(value).trim();
  const num = parseInt(str);
  if (!isNaN(num) && num >= 1 && num <= 6) return num;
  if (str.includes("1")) return 1;
  if (str.includes("2")) return 2;
  if (str.includes("3")) return 3;
  if (str.includes("4")) return 4;
  return null;
}

function detectColumnType(header) {
  if (!header) return { type: "unknown", field: null };
  const h = header.trim();

  // GDPR/KVKK - PII alanlarını atla
  if (isPIIColumn(h)) {
    return { type: "skip", field: null };
  }

  if (DEMOGRAPHIC_MAPPING[h]) {
    return { type: "demographic", field: DEMOGRAPHIC_MAPPING[h] };
  }
  if (SCREEN_TIME_PATTERN.test(h)) {
    return { type: "screen_time", field: "Ekran_Suresi" };
  }
  if (h.includes("Dijital Obezite Ölçeği")) {
    // Dikkat kontrolü sorusu
    if (
      h.includes('"4"') ||
      h.includes('""4""') ||
      h.includes("'4'") ||
      (h.toLowerCase().includes("katılıyorum") &&
        h.toLowerCase().includes("işaretleyiniz"))
    ) {
      return { type: "attention_check", field: "Dikkat_Kontrolu" };
    }
    return { type: "digital_obesity", field: null };
  }
  if (h.includes("Sorumsuzluk Ölçeği")) {
    return { type: "academic_procrastination", field: null };
  }

  // Uyku soruları
  if (h.includes("ne zaman yattınız")) {
    return { type: "sleep", field: "Uyku_Yatis" };
  }
  if (h.includes("uykuya dalmanız")) {
    return { type: "sleep", field: "Uyku_Dalma_Suresi" };
  }
  if (h.includes("ne zaman kalktınız")) {
    return { type: "sleep", field: "Uyku_Kalkis" };
  }
  if (h.includes("kaç saat gerçekten uyudunuz")) {
    return { type: "sleep", field: "Uyku_Suresi" };
  }
  if (h.includes("uyku kalitenizi")) {
    return { type: "sleep", field: "Uyku_Kalitesi" };
  }
  return { type: "unknown", field: null }; // Bilinmeyen alanları kaydetme
}

// ============================================================================
// JASP CSV PARSER (data.csv için - semicolon delimiter)
// ============================================================================

/**
 * JASP formatındaki CSV'yi MongoDB dökümanlarına çevirir
 * CSV Format: ID;Gender;Age;Class_Level;GPA;GPA_Group_Code;Screen_Time_Hours;...
 */
function parseJaspCSV(csvText) {
  console.log("📊 JASP formatı CSV parse ediliyor...");

  const lines = csvText.trim().split("\n");
  if (lines.length < 2) {
    throw new Error("JASP CSV dosyası boş veya geçersiz");
  }

  const headers = lines[0].split(";").map((h) => h.trim());
  const docs = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(";").map((v) => v.trim());
    const row = {};

    headers.forEach((header, idx) => {
      row[header] = values[idx] || "";
    });

    // MongoDB dökümanı oluştur
    const doc = {
      // Demografik veriler
      cinsiyet: parseInt(row["Gender"]) || null,
      cinsiyet_label: parseInt(row["Gender"]) === 1 ? "Kadın" : "Erkek",
      yas: parseInt(row["Age"]) || null,
      sinif: parseInt(row["Class_Level"]) || null,
      gno: parseFloat(row["GPA"]) || null,
      ekran_suresi_saat: parseFloat(row["Screen_Time_Hours"]) || null,

      // Uyku verileri
      uyku_suresi: parseFloat(row["Sleep_Duration_Hours"]) || null,
      uyku_kalitesi: parseInt(row["Sleep_Quality_Score"]) || null,

      // Dijital Obezite maddeleri (DO_1-DO_33, DO_7 yok)
      do_1: parseInt(row["DO_1"]) || null,
      do_2: parseInt(row["DO_2"]) || null,
      do_3: parseInt(row["DO_3"]) || null,
      do_4: parseInt(row["DO_4"]) || null,
      do_5: parseInt(row["DO_5"]) || null,
      do_6: parseInt(row["DO_6"]) || null,
      do_8: parseInt(row["DO_8"]) || null,
      do_9: parseInt(row["DO_9"]) || null,
      do_10: parseInt(row["DO_10"]) || null,
      do_11: parseInt(row["DO_11"]) || null,
      do_12: parseInt(row["DO_12"]) || null,
      do_13: parseInt(row["DO_13"]) || null,
      do_14: parseInt(row["DO_14"]) || null,
      do_15: parseInt(row["DO_15"]) || null,
      do_16: parseInt(row["DO_16"]) || null,
      do_17: parseInt(row["DO_17"]) || null,
      do_18: parseInt(row["DO_18"]) || null,
      do_19: parseInt(row["DO_19"]) || null,
      do_20: parseInt(row["DO_20"]) || null,
      do_21: parseInt(row["DO_21"]) || null,
      do_22: parseInt(row["DO_22"]) || null,
      do_23: parseInt(row["DO_23"]) || null,
      do_24: parseInt(row["DO_24"]) || null,
      do_25: parseInt(row["DO_25"]) || null,
      do_26: parseInt(row["DO_26"]) || null,
      do_27: parseInt(row["DO_27"]) || null,
      do_28: parseInt(row["DO_28"]) || null,
      do_29: parseInt(row["DO_29"]) || null,
      do_30: parseInt(row["DO_30"]) || null,
      do_31: parseInt(row["DO_31"]) || null,
      do_32: parseInt(row["DO_32"]) || null,
      do_33: parseInt(row["DO_33"]) || null,

      // Akademik Erteleme maddeleri (AE_1-AE_19)
      ae_1: parseInt(row["AE_1"]) || null,
      ae_2: parseInt(row["AE_2"]) || null,
      ae_3: parseInt(row["AE_3"]) || null,
      ae_4: parseInt(row["AE_4"]) || null,
      ae_5: parseInt(row["AE_5"]) || null,
      ae_6: parseInt(row["AE_6"]) || null,
      ae_7: parseInt(row["AE_7"]) || null,
      ae_8: parseInt(row["AE_8"]) || null,
      ae_9: parseInt(row["AE_9"]) || null,
      ae_10: parseInt(row["AE_10"]) || null,
      ae_11: parseInt(row["AE_11"]) || null,
      ae_12: parseInt(row["AE_12"]) || null,
      ae_13: parseInt(row["AE_13"]) || null,
      ae_14: parseInt(row["AE_14"]) || null,
      ae_15: parseInt(row["AE_15"]) || null,
      ae_16: parseInt(row["AE_16"]) || null,
      ae_17: parseInt(row["AE_17"]) || null,
      ae_18: parseInt(row["AE_18"]) || null,
      ae_19: parseInt(row["AE_19"]) || null,

      // Toplam skorlar (JASP CSV'de zaten hesaplanmış)
      total_dijital_obezite: parseFloat(row["Total_Dijital_Obezite"]) || null,
      total_akademik_erteleme:
        parseFloat(row["Total_Akademik_Erteleme"]) || null,

      // Ortalamalar - JASP CSV'de zaten hesaplanmış toplam skorları kullan
      do_ortalama: parseFloat(row["Total_Dijital_Obezite"])
        ? Math.round((parseFloat(row["Total_Dijital_Obezite"]) / 32) * 100) /
          100
        : null, // 32 madde (DO_7 dikkat kontrolü hariç)
      ae_ortalama: parseFloat(row["Total_Akademik_Erteleme"])
        ? Math.round((parseFloat(row["Total_Akademik_Erteleme"]) / 19) * 100) /
          100
        : null, // 19 madde

      // GPA Gruplaması
      gno_group:
        row["GPA_Group_Code"] === "1"
          ? "Düşük"
          : row["GPA_Group_Code"] === "2"
          ? "Orta"
          : "Yüksek",
      gno_group_order: parseInt(row["GPA_Group_Code"]) || null,

      // Dijital Obezite Düzeyi
      do_level:
        row["DO_Level_Code"] === "1"
          ? "Düşük"
          : row["DO_Level_Code"] === "2"
          ? "Orta"
          : "Yüksek",
      do_level_order: parseInt(row["DO_Level_Code"]) || null,

      // Metadata
      dikkat_kontrolu_gecti: true, // JASP CSV'de zaten filtrelenmiş
      importedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
      dataSource: "jasp_csv_fallback",
    };

    docs.push(doc);
  }

  console.log(`✅ JASP CSV parse tamamlandı: ${docs.length} kayıt`);
  return docs;
}

// ============================================================================
// MAIN HANDLER
// ============================================================================

/**
 * CSV veri kaynağını okur (Google Sheets veya local CSV dosyası)
 * @param {boolean} useLocalFallback - true ise local CSV kullan
 * @returns {Promise<{csvText: string, isJaspFormat: boolean}>} CSV metin içeriği ve format bilgisi
 */
async function fetchCSVData(useLocalFallback = false) {
  if (useLocalFallback) {
    console.log("📂 Local CSV fallback kullanılıyor: public/assets/data.csv");
    try {
      // Netlify Functions için path: ../../public/assets/data.csv
      const csvPath = join(process.cwd(), "public", "assets", "data.csv");
      const csvText = readFileSync(csvPath, "utf-8");
      console.log("✅ Local CSV başarıyla okundu (JASP formatı)");
      return { csvText, isJaspFormat: true }; // data.csv JASP formatında
    } catch (error) {
      console.error("❌ Local CSV okuma hatası:", error.message);
      throw new Error(`Local CSV dosyası okunamadı: ${error.message}`);
    }
  }

  // Google Sheets'ten çek - 30 saniye timeout
  console.log("🌐 Google Sheets'ten veri çekiliyor...");
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000);

  try {
    const response = await fetch(SHEETS_CSV_URL, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Google Sheets HTTP ${response.status}`);
    }

    const csvText = await response.text();
    console.log("✅ Google Sheets başarıyla okundu");
    return { csvText, isJaspFormat: false }; // Google Sheets orijinal format
  } catch (error) {
    clearTimeout(timeoutId);

    // Timeout veya network hatası - CSV fallback dene
    if (error.name === "AbortError" || error.message.includes("fetch")) {
      console.warn(
        "⚠️ Google Sheets timeout/error - CSV fallback deneniyor..."
      );
      return fetchCSVData(true); // Recursive call with fallback
    }

    throw error;
  }
}

export async function handler(event) {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: "" };
  }

  // Secret kontrolü - production'da zorunlu, dev'de opsiyonel
  const params = event.queryStringParameters || {};
  const syncSecret = process.env.SYNC_SECRET;
  const isDev = process.env.CONTEXT === "dev" || !process.env.CONTEXT;

  // Secret varsa ve eşleşmiyorsa reddet (ama dev modda secret yoksa izin ver)
  if (syncSecret && params.secret !== syncSecret && !isDev) {
    return {
      statusCode: 401,
      headers,
      body: JSON.stringify({ success: false, error: "Unauthorized" }),
    };
  }

  try {
    console.log("🔄 Google Sheets sync başlatılıyor...");

    // CSV veri kaynağını al (Google Sheets veya local fallback)
    const { csvText, isJaspFormat } = await fetchCSVData();

    let docsToInsert = [];

    if (isJaspFormat) {
      // JASP CSV formatı - direkt parse et
      console.log("📊 JASP CSV formatı tespit edildi");
      docsToInsert = parseJaspCSV(csvText);
    } else {
      // Google Sheets formatı - mevcut mantıkla parse et
      console.log("📋 Google Sheets formatı tespit edildi");

      // Multiline CSV parse
      const rows = parseCSV(csvText);

      if (rows.length < 2) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ success: false, error: "Veri bulunamadı" }),
        };
      }

      // Header analizi
      const headerRow = rows[0];
      const columnInfo = [];
      let doIndex = 1;
      let aeIndex = 1;

      for (const header of headerRow) {
        const detected = detectColumnType(header);
        if (detected.type === "digital_obesity") {
          detected.field = `DO_${doIndex}`;
          doIndex++;
        } else if (detected.type === "academic_procrastination") {
          detected.field = `AE_${aeIndex}`;
          aeIndex++;
        }
        columnInfo.push(detected);
      }

      const doCount = doIndex - 1;
      const aeCount = aeIndex - 1;

      // Verileri parse et
      const records = [];
      for (let i = 1; i < rows.length; i++) {
        const values = rows[i];
        const record = {};
        for (let j = 0; j < columnInfo.length; j++) {
          const col = columnInfo[j];
          if (col.type !== "skip" && col.field) {
            record[col.field] = values[j] || "";
          }
        }
        records.push(record);
      }

      console.log(`📊 ${records.length} kayıt bulundu`);

      let skippedAttention = 0;
      let skippedInvalid = 0;

      for (const record of records) {
        // Dikkat kontrolü - Artık filtre olarak kullanmıyoruz, sadece logluyoruz
        let dikkatKontrolu = parseLikert(record["Dikkat_Kontrolu"]);
        if (dikkatKontrolu === null) {
          dikkatKontrolu = parseLikertText(record["Dikkat_Kontrolu"]);
        }
        const dikkatKontroluGecti = dikkatKontrolu === 4;

        // Cinsiyet
        const cinsiyet = parseCinsiyet(record["Cinsiyet"]);
        if (!cinsiyet.num) {
          skippedInvalid++;
          continue;
        }

        // GPA parse et
        const gnoValue = toNumber(record["GNO"]);

        const doc = {
          cinsiyet: cinsiyet.num,
          cinsiyet_label: cinsiyet.label,
          yas: toNumber(record["Yas"]),
          sinif: parseSinif(record["Sinif"]),
          gno: gnoValue,
          ekran_suresi_saat: parseEkranSuresi(record["Ekran_Suresi"]),
        };

        // GPA Gruplaması (H3 ANOVA için)
        // Düşük: 0-1.99, Orta: 2.00-2.99, Yüksek: 3.00-4.00
        if (gnoValue !== null && !isNaN(gnoValue)) {
          if (gnoValue < 2.0) {
            doc.gno_group = "Düşük";
            doc.gno_group_order = 1;
          } else if (gnoValue < 3.0) {
            doc.gno_group = "Orta";
            doc.gno_group_order = 2;
          } else {
            doc.gno_group = "Yüksek";
            doc.gno_group_order = 3;
          }
        }

        // Dijital Obezite - TERS KODLAMA DAHİL
        // NOT: Dikkat kontrolü sorusu (DO_7) ayrı kaydedilir, toplama dahil edilmez
        let doTotal = 0;
        let doValidCount = 0;
        for (let i = 1; i <= doCount; i++) {
          // Dikkat kontrolü maddesini atla (7. soru)
          if (i === 7) continue;

          let val = parseLikert(record[`DO_${i}`]);
          if (val === null) {
            val = parseLikertText(record[`DO_${i}`]);
          }
          if (val !== null) {
            // Ters kodlama uygula (NewValue = 6 - OldValue)
            if (DO_REVERSE_ITEMS.includes(i)) {
              val = applyReverseCoding(val);
            }
            doc[`do_${i}`] = val;
            doTotal += val;
            doValidCount++;
          }
        }
        if (doValidCount > 0) {
          doc.total_dijital_obezite = doTotal;
          doc.do_ortalama = Math.round((doTotal / doValidCount) * 100) / 100;

          // Dijital Obezite Düzeyi Gruplaması (H3 ANOVA için)
          // Düşük: 1.00-2.33, Orta: 2.34-3.66, Yüksek: 3.67-5.00
          const doAvg = doc.do_ortalama;
          if (doAvg <= 2.33) {
            doc.do_level = "Düşük";
            doc.do_level_order = 1;
          } else if (doAvg <= 3.66) {
            doc.do_level = "Orta";
            doc.do_level_order = 2;
          } else {
            doc.do_level = "Yüksek";
            doc.do_level_order = 3;
          }
        }

        // DO_7 (Dikkat Kontrolü Maddesi) - Ayrı olarak kaydet
        // NOT: Toplama dahil edilmez ama veri olarak saklanır
        let do7Val = parseLikert(record["DO_7"]);
        if (do7Val === null) {
          do7Val = parseLikertText(record["DO_7"]);
        }
        if (do7Val !== null) {
          doc.do_7 = do7Val; // Dikkat kontrolü maddesi (orijinal değer)
        }

        // Akademik Erteleme - TERS KODLAMA DAHİL
        let aeTotal = 0;
        let aeValidCount = 0;
        for (let i = 1; i <= aeCount; i++) {
          let val = parseLikert(record[`AE_${i}`]);
          if (val === null) {
            val = parseLikertText(record[`AE_${i}`]);
          }
          if (val !== null) {
            // Ters kodlama uygula (NewValue = 6 - OldValue)
            if (AE_REVERSE_ITEMS.includes(i)) {
              val = applyReverseCoding(val);
            }
            doc[`ae_${i}`] = val;
            aeTotal += val;
            aeValidCount++;
          }
        }
        if (aeValidCount > 0) {
          doc.total_akademik_erteleme = aeTotal;
          doc.ae_ortalama = Math.round((aeTotal / aeValidCount) * 100) / 100;
        }

        // Uyku verileri
        if (record["Uyku_Yatis"]) {
          doc.uyku_yatis = record["Uyku_Yatis"];
        }
        if (record["Uyku_Dalma_Suresi"]) {
          doc.uyku_dalma_suresi = toNumber(record["Uyku_Dalma_Suresi"]);
        }
        if (record["Uyku_Kalkis"]) {
          doc.uyku_kalkis = record["Uyku_Kalkis"];
        }
        if (record["Uyku_Suresi"]) {
          doc.uyku_suresi = toNumber(record["Uyku_Suresi"]);
        }
        if (record["Uyku_Kalitesi"]) {
          doc.uyku_kalitesi = parseUykuKalitesi(record["Uyku_Kalitesi"]);
        }

        // Dikkat kontrolü ve tarih damgaları
        doc.dikkat_kontrolu_gecti = dikkatKontroluGecti;
        doc.importedAt = new Date();
        doc.createdAt = new Date();
        doc.updatedAt = new Date();
        doc.dataSource = "google_sheets";

        docsToInsert.push(doc);
      }
    }

    // MongoDB'ye bağlan
    const client = await connectToDatabase();
    const db = client.db("digital_obesity");
    const collection = db.collection("survey_responses");

    // Önce mevcut verileri sil
    await collection.deleteMany({});

    // Bulk insert - tek seferde tüm dokümanları ekle
    let insertedCount = 0;
    if (docsToInsert.length > 0) {
      const result = await collection.insertMany(docsToInsert, {
        ordered: false,
      });
      insertedCount = result.insertedCount;
    }

    const totalCount = await collection.countDocuments();

    // Response mesajını data source'a göre ayarla
    const dataSource = isJaspFormat ? "JASP CSV Fallback" : "Google Sheets";
    const responseMessage = isJaspFormat
      ? "Senkronizasyon tamamlandı (JASP CSV fallback kullanıldı)"
      : "Senkronizasyon tamamlandı (Google Sheets)";

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        message: responseMessage,
        dataSource: dataSource,
        stats: {
          insertedRecords: insertedCount,
          totalInDB: totalCount,
        },
        timestamp: new Date().toISOString(),
      }),
    };
  } catch (error) {
    console.error("Sync hatası:", error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ success: false, error: error.message }),
    };
  }
}
