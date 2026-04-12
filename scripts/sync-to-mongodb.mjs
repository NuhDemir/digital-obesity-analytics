/**
 * Google Sheets → MongoDB Senkronizasyon Scripti
 * Doğrudan çalıştırılabilir: node scripts/sync-to-mongodb.mjs
 */

import { MongoClient } from "mongodb";
import Papa from "papaparse";

// ============================================================================
// CONFIGURATION
// ============================================================================

const MONGODB_URI =
  "mongodb+srv://nuhdemirdev:h8jARsUwIauTCvzp@cluster0.via7x9a.mongodb.net/digital_obesity?appName=Cluster0";
const SPREADSHEET_ID = "1OGyYbXNc3nWkFdL-p2ePfOZWGH_GNXl_E0EYKAKOa-E";
const SHEET_NAME = "Form Yanıtları 1";
const SHEETS_CSV_URL = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(
  SHEET_NAME
)}`;

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

const SCREEN_TIME_PATTERN = /Ekran Süresi|Dijital Denge|Son 7 gün/;

const DEMOGRAPHIC_MAPPING = {
  Cinsiyet: "Cinsiyet",
  Yaş: "Yas",
  Sınıf: "Sinif",
  "Genel Not Ortalaması(AGNO)": "GNO",
};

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
  const num = parseInt(str);
  if (!isNaN(num) && num >= 1 && num <= 5) return num;
  const normalized = str.toLowerCase().trim();
  for (const [text, val] of Object.entries(LIKERT_TEXT_MAP)) {
    if (normalized.includes(text) || normalized === text) {
      return val;
    }
  }
  return null;
}

/**
 * REVERSE CODING ITEMS (Matching DataProcessor.js)
 * DO: 19, 20, 24, 25, 28, 31 (These are 1-indexed items in the scale)
 * Note: Item 7 is Attention Check and excluded from scale analysis but kept in record.
 * AE: 19
 */
const DO_REVERSE_ITEMS = [19, 20, 24, 25, 28, 31];
const AE_REVERSE_ITEMS = [19];

function applyReverseCoding(value) {
  if (value === null || value === undefined) return null;
  if (typeof value !== "number" || isNaN(value)) return null;
  return 6 - value;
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

function parseUykuKalitesi(value) {
  if (!value) return null;
  const str = String(value).trim().toLowerCase();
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
  if (!value) return { num: null, label: null };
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
  if (!value) return null;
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

  if (isPIIColumn(h)) return { type: "skip", field: null };
  if (DEMOGRAPHIC_MAPPING[h])
    return { type: "demographic", field: DEMOGRAPHIC_MAPPING[h] };
  if (SCREEN_TIME_PATTERN.test(h))
    return { type: "screen_time", field: "Ekran_Suresi" };

  if (h.includes("Dijital Obezite Ölçeği")) {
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
  if (h.includes("Sorumsuzluk Ölçeği"))
    return { type: "academic_procrastination", field: null };
  
  // Uyku soruları
  if (h.includes("ne zaman yattınız")) return { type: "sleep", field: "Uyku_Yatis" };
  if (h.includes("uykuya dalmanız")) return { type: "sleep", field: "Uyku_Dalma_Suresi" };
  if (h.includes("ne zaman kalktınız")) return { type: "sleep", field: "Uyku_Kalkis" };
  if (h.includes("kaç saat gerçekten uyudunuz")) return { type: "sleep", field: "Uyku_Suresi" };
  if (h.includes("uyku kalitenizi")) return { type: "sleep", field: "Uyku_Kalitesi" };

  return { type: "unknown", field: null };
}

// ============================================================================
// MAIN SYNC FUNCTION
// ============================================================================

async function syncGoogleSheetsToMongoDB() {
  console.log("🔄 Google Sheets sync başlatılıyor...");
  console.log(`📊 Spreadsheet: ${SPREADSHEET_ID}`);
  console.log(`📋 Sheet: ${SHEET_NAME}`);

  // Google Sheets'ten veri çek
  console.log("\n1️⃣ Google Sheets'ten veri çekiliyor...");
  const response = await fetch(SHEETS_CSV_URL);
  if (!response.ok) {
    throw new Error(`Google Sheets hatası: ${response.status}`);
  }

  const csvText = await response.text();
  console.log(`   ✓ CSV verisi indirildi (${csvText.length} byte)`);

  // PapaParse ile parse et
  console.log("\n2️⃣ CSV parse ediliyor...");
  const parseResult = Papa.parse(csvText, {
    header: false,
    skipEmptyLines: true,
  });

  if (parseResult.errors.length > 0) {
    console.warn(`   ⚠ Parse sırasında ${parseResult.errors.length} hata oluştu`);
  }

  const lines = parseResult.data;
  console.log(`   ✓ ${lines.length - 1} kayıt bulundu`);

  // Header analizi
  console.log("\n3️⃣ Header analizi yapılıyor...");
  const headerLine = lines[0];
  const columnInfo = [];
  let doIndex = 1;
  let aeIndex = 1;

  for (const header of headerLine) {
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
  console.log(`   ✓ ${doCount} Dijital Obezite maddesi`);
  console.log(`   ✓ ${aeCount} Akademik Erteleme maddesi`);

  // Verileri parse et
  console.log("\n4️⃣ Veriler işleniyor...");
  const rawRecords = [];
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i];
    const record = {};
    for (let j = 0; j < columnInfo.length; j++) {
      const col = columnInfo[j];
      if (col.type !== "skip" && col.field) {
        record[col.field] = values[j] || "";
      }
    }
    rawRecords.push(record);
  }
  console.log(`   ✓ ${rawRecords.length} kayıt hazırlandı`);

  // MongoDB bağlantısı
  console.log("\n5️⃣ MongoDB'ye bağlanılıyor...");
  const client = new MongoClient(MONGODB_URI);
  try {
    await client.connect();
    console.log("   ✓ MongoDB bağlantısı başarılı");

    const db = client.db("digital_obesity");
    const collection = db.collection("survey_responses");

    // Mevcut verileri sil
    const deleteResult = await collection.deleteMany({});
    console.log(`   ✓ ${deleteResult.deletedCount} eski kayıt silindi`);

    // Yeni verileri ekle
    console.log("\n6️⃣ Veriler veritabanına aktarılıyor...");
    let insertedCount = 0;
    let skippedAttention = 0;
    let skippedInvalid = 0;

    const docs = [];

    for (const record of rawRecords) {
      // Dikkat kontrolü
      let dikkatKontrolu = parseLikert(record["Dikkat_Kontrolu"]);
      if (dikkatKontrolu === null) {
        dikkatKontrolu = parseLikertText(record["Dikkat_Kontrolu"]);
      }

      const dikkatKontroluGecti = dikkatKontrolu === 4;
      if (!dikkatKontroluGecti) {
        skippedAttention++;
        continue;
      }

      // Cinsiyet
      const cinsiyet = parseCinsiyet(record["Cinsiyet"]);
      if (!cinsiyet.num) {
        skippedInvalid++;
        continue;
      }

      const gnoValue = toNumber(record["GNO"]);

      const doc = {
        dikkat_kontrolu_gecti: true,
        cinsiyet: cinsiyet.num,
        cinsiyet_label: cinsiyet.label,
        yas: toNumber(record["Yas"]),
        sinif: parseSinif(record["Sinif"]),
        gno: gnoValue,
        ekran_suresi_saat: parseEkranSuresi(record["Ekran_Suresi"]),
        
        // Uyku verileri
        uyku_yatis: record["Uyku_Yatis"],
        uyku_dalma_suresi: toNumber(record["Uyku_Dalma_Suresi"]),
        uyku_kalkis: record["Uyku_Kalkis"],
        uyku_suresi: toNumber(record["Uyku_Suresi"]),
        uyku_kalitesi: parseUykuKalitesi(record["Uyku_Kalitesi"]),

        createdAt: new Date(),
        updatedAt: new Date(),
        importedAt: new Date(),
        dataSource: "google_sheets_sync_script"
      };

      // GPA Gruplaması (H3 ANOVA için)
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

      // Dijital Obezite - STORE RAW VALUES
      let doSumForAverage = 0;
      let doCountForAverage = 0;
      for (let i = 1; i <= doCount; i++) {
        let val = parseLikert(record[`DO_${i}`]);
        if (val === null) val = parseLikertText(record[`DO_${i}`]);
        
        if (val !== null) {
          doc[`do_${i}`] = val; // Store RAW value
          
          // Calculate average WITH reverse coding for analysis
          if (i !== 7) { // Skip attention check item in calculation
            let analysisVal = val;
            if (DO_REVERSE_ITEMS.includes(i)) analysisVal = applyReverseCoding(val);
            doSumForAverage += analysisVal;
            doCountForAverage++;
          }
        }
      }
      
      if (doCountForAverage > 0) {
        doc.total_dijital_obezite = doSumForAverage;
        doc.do_ortalama = Math.round((doSumForAverage / doCountForAverage) * 100) / 100;
        
        // Dijital Obezite Düzeyi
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

      // Akademik Erteleme - STORE RAW VALUES
      let aeSumForAverage = 0;
      let aeCountForAverage = 0;
      for (let i = 1; i <= aeCount; i++) {
        let val = parseLikert(record[`AE_${i}`]);
        if (val === null) val = parseLikertText(record[`AE_${i}`]);
        
        if (val !== null) {
          doc[`ae_${i}`] = val; // Store RAW value
          
          let analysisVal = val;
          if (AE_REVERSE_ITEMS.includes(i)) analysisVal = applyReverseCoding(val);
          aeSumForAverage += analysisVal;
          aeCountForAverage++;
        }
      }
      
      if (aeCountForAverage > 0) {
        doc.total_akademik_erteleme = aeSumForAverage;
        doc.ae_ortalama = Math.round((aeSumForAverage / aeCountForAverage) * 100) / 100;
      }

      docs.push(doc);
    }

    if (docs.length > 0) {
      const insertResult = await collection.insertMany(docs);
      insertedCount = insertResult.insertedCount;
    }

    const finalCount = await collection.countDocuments();

    console.log("\n" + "=".repeat(50));
    console.log("✅ SENKRONIZASYON TAMAMLANDI!");
    console.log("=".repeat(50));
    console.log(`📊 Google Sheets'ten okunan: ${rawRecords.length}`);
    console.log(`✓ MongoDB'ye eklenen: ${insertedCount}`);
    console.log(`⚠ Dikkat kontrolü başarısız: ${skippedAttention}`);
    console.log(`⚠ Geçersiz veri: ${skippedInvalid}`);
    console.log(`📁 Toplam kayıt (DB): ${finalCount}`);
    console.log("=".repeat(50));

  } finally {
    await client.close();
  }
}

// Çalıştır
syncGoogleSheetsToMongoDB()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("❌ HATA:", err);
    process.exit(1);
  });
