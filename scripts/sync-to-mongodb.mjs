/**
 * Google Sheets → MongoDB Senkronizasyon Scripti
 * Doğrudan çalıştırılabilir: node scripts/sync-to-mongodb.mjs
 */

import { MongoClient } from "mongodb";

// ============================================================================
// CONFIGURATION
// ============================================================================

const MONGODB_URI =
  "mongodb+srv://nuhdemirdev:0Y0xiBP6w2Uo7VMG@cluster0.kotspfr.mongodb.net/?appName=Cluster0";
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

// Ters kodlama maddeleri
const DO_REVERSE_ITEMS = [5, 8, 10, 15, 23, 28];
const AE_REVERSE_ITEMS = [1];

function applyReverseCoding(value) {
  if (value === null || value === undefined) return null;
  return 6 - value;
}

function parseCSVLine(line) {
  const result = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      result.push(current.trim().replace(/^"|"$/g, ""));
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current.trim().replace(/^"|"$/g, ""));
  return result;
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
  if (h.includes("kaç saat gerçekten uyudunuz"))
    return { type: "sleep", field: "Uyku_Suresi" };
  if (h.includes("uyku kalitenizi"))
    return { type: "sleep", field: "Uyku_Kalitesi" };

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
  const lines = csvText.split("\n").filter((line) => line.trim());
  console.log(`   ✓ ${lines.length - 1} satır bulundu`);

  // Header analizi
  console.log("\n2️⃣ Header analizi yapılıyor...");
  const headerLine = parseCSVLine(lines[0]);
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
  console.log("\n3️⃣ Veriler parse ediliyor...");
  const records = [];
  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    const record = {};
    for (let j = 0; j < columnInfo.length; j++) {
      const col = columnInfo[j];
      if (col.type !== "skip" && col.field) {
        record[col.field] = values[j] || "";
      }
    }
    records.push(record);
  }
  console.log(`   ✓ ${records.length} kayıt parse edildi`);

  // MongoDB bağlantısı
  console.log("\n4️⃣ MongoDB'ye bağlanılıyor...");
  const client = new MongoClient(MONGODB_URI);
  await client.connect();
  console.log("   ✓ MongoDB bağlantısı başarılı");

  const db = client.db();
  const collection = db.collection("surveyresponses");

  // Mevcut verileri sil
  const deleteResult = await collection.deleteMany({});
  console.log(`   ✓ ${deleteResult.deletedCount} eski kayıt silindi`);

  // Yeni verileri ekle
  console.log("\n5️⃣ Veriler işleniyor ve ekleniyor...");
  let insertedCount = 0;
  let skippedAttention = 0;
  let skippedInvalid = 0;

  for (const record of records) {
    // Dikkat kontrolü
    let dikkatKontrolu = parseLikert(record["Dikkat_Kontrolu"]);
    if (dikkatKontrolu === null) {
      dikkatKontrolu = parseLikertText(record["Dikkat_Kontrolu"]);
    }
    if (dikkatKontrolu !== 4) {
      skippedAttention++;
      continue;
    }

    // Cinsiyet
    const cinsiyet = parseCinsiyet(record["Cinsiyet"]);
    if (!cinsiyet.num) {
      skippedInvalid++;
      continue;
    }

    const doc = {
      dikkat_kontrolu_gecti: true,
      cinsiyet: cinsiyet.num,
      cinsiyet_label: cinsiyet.label,
      yas: toNumber(record["Yas"]),
      sinif: parseSinif(record["Sinif"]),
      gno: toNumber(record["GNO"]),
      ekran_suresi_saat: parseEkranSuresi(record["Ekran_Suresi"]),
      createdAt: new Date(),
    };

    // Dijital Obezite - TERS KODLAMA DAHİL
    let doTotal = 0;
    let doValidCount = 0;
    for (let i = 1; i <= doCount; i++) {
      let val = parseLikert(record[`DO_${i}`]);
      if (val === null) val = parseLikertText(record[`DO_${i}`]);
      if (val !== null) {
        if (DO_REVERSE_ITEMS.includes(i)) val = applyReverseCoding(val);
        doc[`do_${i}`] = val;
        doTotal += val;
        doValidCount++;
      }
    }
    if (doValidCount > 0) {
      doc.total_dijital_obezite = doTotal;
      doc.avg_dijital_obezite =
        Math.round((doTotal / doValidCount) * 100) / 100;
    }

    // Akademik Erteleme - TERS KODLAMA DAHİL
    let aeTotal = 0;
    let aeValidCount = 0;
    for (let i = 1; i <= aeCount; i++) {
      let val = parseLikert(record[`AE_${i}`]);
      if (val === null) val = parseLikertText(record[`AE_${i}`]);
      if (val !== null) {
        if (AE_REVERSE_ITEMS.includes(i)) val = applyReverseCoding(val);
        doc[`ae_${i}`] = val;
        aeTotal += val;
        aeValidCount++;
      }
    }
    if (aeValidCount > 0) {
      doc.total_akademik_erteleme = aeTotal;
      doc.avg_akademik_erteleme =
        Math.round((aeTotal / aeValidCount) * 100) / 100;
    }

    // Uyku
    if (record["Uyku_Suresi"])
      doc.uyku_suresi = toNumber(record["Uyku_Suresi"]);
    if (record["Uyku_Kalitesi"])
      doc.uyku_kalitesi = parseUykuKalitesi(record["Uyku_Kalitesi"]);

    await collection.insertOne(doc);
    insertedCount++;
  }

  const totalCount = await collection.countDocuments();

  // Bağlantıyı kapat
  await client.close();

  console.log("\n" + "=".repeat(50));
  console.log("✅ SENKRONIZASYON TAMAMLANDI!");
  console.log("=".repeat(50));
  console.log(`📊 Google Sheets'ten okunan: ${records.length}`);
  console.log(`✓ MongoDB'ye eklenen: ${insertedCount}`);
  console.log(`⚠ Dikkat kontrolü başarısız: ${skippedAttention}`);
  console.log(`⚠ Geçersiz veri: ${skippedInvalid}`);
  console.log(`📁 Toplam kayıt (DB): ${totalCount}`);
  console.log("=".repeat(50));
}

// Çalıştır
syncGoogleSheetsToMongoDB()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("❌ HATA:", err);
    process.exit(1);
  });
