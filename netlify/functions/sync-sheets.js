/**
 * Netlify Function: Google Sheets Sync Webhook
 *
 * Bu endpoint Google Sheets'ten veri çekip MongoDB'yi günceller.
 * survey_data_jasp.csv formatında dönüşüm yapar (convertCSV.js mantığı).
 *
 * Kullanım:
 *   GET/POST /.netlify/functions/sync-sheets
 *   POST /.netlify/functions/sync-sheets?secret=YOUR_SECRET
 */

import { MongoClient } from "mongodb";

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
    "çok kötü": 1,
    "cok kotu": 1,
    "oldukça kötü": 2,
    "oldukca kotu": 2,
    "oldukça iyi": 3,
    "oldukca iyi": 3,
    "çok iyi": 4,
    "cok iyi": 4,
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

  if (DEMOGRAPHIC_MAPPING[h]) {
    return { type: "demographic", field: DEMOGRAPHIC_MAPPING[h] };
  }
  if (SCREEN_TIME_PATTERN.test(h)) {
    return { type: "screen_time", field: "Ekran_Suresi" };
  }
  if (h.includes("Dijital Obezite Ölçeği")) {
    if (h.includes('"4"') || h.includes('""4""') || h.includes("'4'")) {
      return { type: "attention_check", field: "Dikkat_Kontrolu" };
    }
    return { type: "digital_obesity", field: null };
  }
  if (h.includes("Sorumsuzluk Ölçeği")) {
    return { type: "academic_procrastination", field: null };
  }
  if (h.includes("kaç saat gerçekten uyudunuz")) {
    return { type: "sleep", field: "Uyku_Suresi" };
  }
  if (h.includes("uyku kalitenizi")) {
    return { type: "sleep", field: "Uyku_Kalitesi" };
  }
  if (h.includes("E-posta") || h.includes("email")) {
    return { type: "skip", field: null };
  }
  if (h.includes("Zaman damgası") || h.includes("Timestamp")) {
    return { type: "timestamp", field: "timestamp" };
  }
  return { type: "unknown", field: h };
}

// ============================================================================
// MAIN HANDLER
// ============================================================================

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

    // Google Sheets'ten veri çek
    const response = await fetch(SHEETS_CSV_URL);
    if (!response.ok) {
      throw new Error(`Google Sheets hatası: ${response.status}`);
    }

    const csvText = await response.text();
    const lines = csvText.split("\n").filter((line) => line.trim());

    if (lines.length < 2) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ success: false, error: "Veri bulunamadı" }),
      };
    }

    // Header analizi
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

    // Verileri parse et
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

    console.log(`📊 ${records.length} kayıt bulundu`);

    // MongoDB'ye bağlan
    const client = await connectToDatabase();
    const db = client.db();
    const collection = db.collection("surveyresponses");

    // Önce mevcut verileri sil
    await collection.deleteMany({});

    let insertedCount = 0;
    let skippedAttention = 0;
    let skippedInvalid = 0;

    for (const record of records) {
      // Dikkat kontrolü
      const dikkatKontrolu = parseLikert(record["Dikkat_Kontrolu"]);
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

      if (record["timestamp"]) {
        doc.timestamp = record["timestamp"];
      }

      // Dijital Obezite
      let doTotal = 0;
      let doValidCount = 0;
      for (let i = 1; i <= doCount; i++) {
        const val = parseLikert(record[`DO_${i}`]);
        if (val !== null) {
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

      // Akademik Erteleme
      let aeTotal = 0;
      let aeValidCount = 0;
      for (let i = 1; i <= aeCount; i++) {
        const val = parseLikert(record[`AE_${i}`]);
        if (val !== null) {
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
      if (record["Uyku_Suresi"]) {
        doc.uyku_suresi = toNumber(record["Uyku_Suresi"]);
      }
      if (record["Uyku_Kalitesi"]) {
        doc.uyku_kalitesi = parseUykuKalitesi(record["Uyku_Kalitesi"]);
      }

      await collection.insertOne(doc);
      insertedCount++;
    }

    const totalCount = await collection.countDocuments();

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        message: "Senkronizasyon tamamlandı (convertCSV.js formatı)",
        stats: {
          sheetsRecords: records.length,
          insertedRecords: insertedCount,
          skippedAttention: skippedAttention,
          skippedInvalid: skippedInvalid,
          totalInDB: totalCount,
          doItemCount: doCount,
          aeItemCount: aeCount,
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
