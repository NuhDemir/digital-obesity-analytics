/**
 * Netlify Function: JASP/SPSS Export
 * ===================================
 *
 * Bu endpoint MongoDB'deki verileri alır, ETL işlemleri uygular ve
 * JASP/SPSS analizi için optimize edilmiş CSV dosyası döndürür.
 *
 * ÖNEMLİ NOTLAR:
 * - Ters kodlama (Reverse Coding) sync-sheets.js'te MongoDB'ye kaydedilirken ZATEN yapılıyor
 * - DO_REVERSE_ITEMS: [18, 19, 23, 24, 27, 30]
 * - AE_REVERSE_ITEMS: [19]
 * - Bu dosyada tekrar ters kodlama YAPILMAMALI!
 * - DO_7 dikkat kontrolü maddesidir - alt boyut hesaplamalarına ve CSV'ye DAHİL EDİLMEZ
 *
 * Alt Boyutlar (H2 için):
 * - Sub_Ego_Surfing: do_1 - do_6 ortalaması
 * - Sub_Dependency: do_8 - do_14 ortalaması (do_7 hariç - dikkat kontrolü)
 * - Sub_Accessibility: do_15 - do_19 ortalaması
 * - Sub_Content_Loading: do_20 - do_26 ortalaması
 * - Sub_Reference: do_27 - do_33 ortalaması
 *
 * Gruplama Değişkenleri (H3 için):
 * - DO_Level: Dusuk_Risk (<2.5), Orta_Risk (2.5-4.0), Yuksek_Risk (≥4.0)
 * - DO_Level_Code: 1, 2, 3 (ordinal sorting için)
 * - GPA_Group: Yuksek (≥3.5), Dusuk (<3.5)
 * - GPA_Group_Code: 1, 2 (ordinal sorting için)
 *
 * ETL Kuralları:
 * 1. Filtering: dikkat_kontrolu_gecti === true olanlar
 * 2. Score Calculation: Alt boyutlar, Total_DO, Total_AE, FoMO_Score
 * 3. Grouping: DO_Level, GPA_Group hesaplama
 * 4. Column Cleanup: _id, __v, timestamps, do_7 çıkarılır
 *
 * Kullanım:
 *   GET /.netlify/functions/export-jasp
 *   GET /.netlify/functions/export-jasp?format=json
 */

import { connectDB } from "./utils/db.js";
import SurveyResponse from "./utils/SurveyResponse.js";

// ============================================================================
// CONFIGURATION
// ============================================================================

// FoMO proxy maddeleri (Dijital Obezite ölçeğinden)
const FOMO_ITEMS = [11, 15, 17]; // do_11, do_15, do_17

// Alt boyut tanımları (DO_7 dikkat kontrolü olduğu için hariç)
const SUB_DIMENSIONS = {
  Sub_Ego_Surfing: { start: 1, end: 6 }, // do_1 - do_6
  Sub_Dependency: { start: 8, end: 14 }, // do_8 - do_14 (do_7 hariç!)
  Sub_Accessibility: { start: 15, end: 19 }, // do_15 - do_19
  Sub_Content_Loading: { start: 20, end: 26 }, // do_20 - do_26
  Sub_Reference: { start: 27, end: 33 }, // do_27 - do_33
};

// CSV'den çıkarılacak alanlar (temiz sayısal veri seti için)
const EXCLUDED_FIELDS = [
  // MongoDB internal fields
  "_id",
  "__v",
  "updatedAt",
  "createdAt",
  "importedAt",
  // Attention check (internal use only)
  "dikkat_kontrolu_gecti",
  "DO_7",
  "Attention_Check_Passed",
  // String-based columns not needed for JASP analysis
  "Screen_Time_Formatted", // We keep Screen_Time_Hours (numeric)
  "Sleep_Bedtime", // Raw string time not needed
  "Sleep_Waketime", // Raw string time not needed
  "Sleep_Latency_Min", // Not needed for main analysis
  "Gender_Label", // We keep Gender (1/2 numeric)
  "GPA_Group", // We keep GPA_Group_Code (numeric)
  "DO_Level", // We keep DO_Level_Code (numeric)
];

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Belirtilen aralıktaki alanların ortalamasını hesaplar
 * @param {Object} record - Veri kaydı
 * @param {string} prefix - Alan öneki (örn: "do")
 * @param {number} start - Başlangıç indeksi
 * @param {number} end - Bitiş indeksi
 * @param {number[]} exclude - Hariç tutulacak indeksler
 * @returns {number|null} Ortalama veya null
 */
function calculateRangeAverage(record, prefix, start, end, exclude = []) {
  let sum = 0;
  let validCount = 0;

  for (let i = start; i <= end; i++) {
    if (exclude.includes(i)) continue;

    const fieldName = `${prefix}_${i}`;
    const value = record[fieldName];

    if (value !== null && value !== undefined && !isNaN(value)) {
      sum += Number(value);
      validCount++;
    }
  }

  return validCount > 0 ? Math.round((sum / validCount) * 100) / 100 : null;
}

/**
 * Tüm DO maddelerinin ortalamasını hesaplar (do_7 hariç)
 * @param {Object} record - Veri kaydı
 * @returns {number|null} Total DO ortalaması
 */
function calculateTotalDO(record) {
  let sum = 0;
  let validCount = 0;

  for (let i = 1; i <= 33; i++) {
    if (i === 7) continue; // do_7 dikkat kontrolü - hariç tut

    const value = record[`do_${i}`];
    if (value !== null && value !== undefined && !isNaN(value)) {
      sum += Number(value);
      validCount++;
    }
  }

  return validCount > 0 ? Math.round((sum / validCount) * 100) / 100 : null;
}

/**
 * Tüm AE maddelerinin ortalamasını hesaplar
 * @param {Object} record - Veri kaydı
 * @returns {number|null} Total AE ortalaması
 */
function calculateTotalAE(record) {
  let sum = 0;
  let validCount = 0;

  for (let i = 1; i <= 19; i++) {
    const value = record[`ae_${i}`];
    if (value !== null && value !== undefined && !isNaN(value)) {
      sum += Number(value);
      validCount++;
    }
  }

  return validCount > 0 ? Math.round((sum / validCount) * 100) / 100 : null;
}

/**
 * FoMO skorunu hesaplar (do_11, do_15, do_17 ortalaması)
 * @param {Object} record - Veri kaydı
 * @returns {number|null} FoMO skoru
 */
function calculateFoMO(record) {
  const values = FOMO_ITEMS.map((i) => record[`do_${i}`]).filter(
    (v) => v != null && !isNaN(v)
  );
  if (values.length < 2) return null;
  const sum = values.reduce((a, b) => a + Number(b), 0);
  return Math.round((sum / values.length) * 100) / 100;
}

/**
 * Alt boyut skorlarını hesaplar
 * @param {Object} record - Veri kaydı
 * @returns {Object} Alt boyut skorları
 */
function calculateSubDimensions(record) {
  const subScores = {};

  for (const [name, range] of Object.entries(SUB_DIMENSIONS)) {
    subScores[name] = calculateRangeAverage(
      record,
      "do",
      range.start,
      range.end
    );
  }

  return subScores;
}

/**
 * DO Level (Risk Grubu) hesaplar
 * @param {number|null} totalDO - Total Dijital Obezite skoru
 * @returns {Object} {level: string, code: number}
 */
function calculateDOLevel(totalDO) {
  if (totalDO === null || totalDO === undefined) {
    return { level: null, code: null };
  }

  if (totalDO < 2.5) {
    return { level: "Dusuk_Risk", code: 1 };
  } else if (totalDO < 4.0) {
    return { level: "Orta_Risk", code: 2 };
  } else {
    return { level: "Yuksek_Risk", code: 3 };
  }
}

/**
 * GPA Group hesaplar
 * @param {number|null} gpa - GPA değeri
 * @returns {Object} {group: string, code: number}
 */
function calculateGPAGroup(gpa) {
  if (gpa === null || gpa === undefined || isNaN(gpa)) {
    return { group: null, code: null };
  }

  if (gpa >= 3.5) {
    return { group: "Yuksek", code: 2 };
  } else {
    return { group: "Dusuk", code: 1 };
  }
}

/**
 * Tek bir kayıt için tam ETL transformasyonu uygular
 * Golden Dataset şemasına göre sıralı sütunlar oluşturur
 *
 * @param {Object} record - MongoDB kaydı
 * @param {number} index - Kayıt indeksi
 * @returns {Object|null} Transform edilmiş kayıt veya null (filtrelendiyse)
 */
function transformRecord(record, index) {
  // =========================================================================
  // 1. FILTERING: Dikkat kontrolü geçmeyenleri atla
  // =========================================================================
  if (record.dikkat_kontrolu_gecti === false) {
    return null;
  }

  // =========================================================================
  // 2. SCORE CALCULATIONS
  // =========================================================================

  // Total Dijital Obezite (do_7 hariç - dikkat kontrolü)
  const Total_Dijital_Obezite = calculateTotalDO(record);

  // Total Akademik Erteleme
  const Total_Akademik_Erteleme = calculateTotalAE(record);

  // Alt boyut skorları (H2 için kritik)
  const subDimensions = calculateSubDimensions(record);

  // FoMO Score (H6 için)
  const FoMO_Score = calculateFoMO(record);

  // =========================================================================
  // 3. GROUPING CALCULATIONS (H3 için kritik)
  // =========================================================================

  // DO Level (Risk Grubu)
  const doLevel = calculateDOLevel(Total_Dijital_Obezite);

  // GPA Group
  const gpaGroup = calculateGPAGroup(record.gno);

  // =========================================================================
  // 4. GOLDEN DATASET SCHEMA - Optimal Column Order for JASP
  // =========================================================================

  const transformed = {};

  // ---------------------------------------------------------------------------
  // SECTION 1: ID
  // ---------------------------------------------------------------------------
  transformed.ID = index + 1;

  // ---------------------------------------------------------------------------
  // SECTION 2: Demographics
  // ---------------------------------------------------------------------------
  transformed.Gender = record.cinsiyet; // 1: Kadın, 2: Erkek
  transformed.Age = record.yas;
  transformed.Class_Level = record.sinif;
  transformed.GPA = record.gno; // Sayısal (0-4)
  transformed.GPA_Group_Code = gpaGroup.code; // 1: Dusuk, 2: Yuksek

  // ---------------------------------------------------------------------------
  // SECTION 3: Key Metrics (Numeric only)
  // ---------------------------------------------------------------------------
  transformed.Screen_Time_Hours = record.ekran_suresi_saat; // Sayısal (saat)
  transformed.Sleep_Duration_Hours = record.uyku_suresi ?? null;
  transformed.Sleep_Quality_Score = record.uyku_kalitesi ?? null; // 1-4 scale

  // ---------------------------------------------------------------------------
  // SECTION 4: Digital Obesity Items (DO_1 - DO_33, excluding DO_7)
  // ---------------------------------------------------------------------------
  for (let i = 1; i <= 33; i++) {
    if (i === 7) continue; // do_7 dikkat kontrolü - hariç tut
    transformed[`DO_${i}`] = record[`do_${i}`] ?? null;
  }

  // ---------------------------------------------------------------------------
  // SECTION 5: Academic Procrastination Items (AE_1 - AE_19)
  // ---------------------------------------------------------------------------
  for (let i = 1; i <= 19; i++) {
    transformed[`AE_${i}`] = record[`ae_${i}`] ?? null;
  }

  // ---------------------------------------------------------------------------
  // SECTION 6: Calculated Sub-Dimensions (H2 Regression)
  // ---------------------------------------------------------------------------
  transformed.Sub_Ego_Surfing = subDimensions.Sub_Ego_Surfing;
  transformed.Sub_Dependency = subDimensions.Sub_Dependency;
  transformed.Sub_Accessibility = subDimensions.Sub_Accessibility;
  transformed.Sub_Content_Loading = subDimensions.Sub_Content_Loading;
  transformed.Sub_Reference = subDimensions.Sub_Reference;

  // ---------------------------------------------------------------------------
  // SECTION 7: Calculated Totals & Groups
  // ---------------------------------------------------------------------------
  transformed.Total_Dijital_Obezite = Total_Dijital_Obezite;
  transformed.Total_Akademik_Erteleme = Total_Akademik_Erteleme;
  transformed.DO_Level_Code = doLevel.code; // 1: Dusuk, 2: Orta, 3: Yuksek
  transformed.FoMO_Score = FoMO_Score;

  return transformed;
}

/**
 * Array'i JASP uyumlu CSV string'e dönüştürür
 * - Semicolon (;) delimiter kullanır (Excel/JASP standart)
 * - Ondalık sayılar nokta (.) ile
 * - String değerler tırnak içinde
 * @param {Object[]} data - Transform edilmiş veri dizisi
 * @returns {string} CSV içeriği
 */
function arrayToCSV(data) {
  if (!data || data.length === 0) {
    return "";
  }

  // Hariç tutulacak alanları filtrele
  const allHeaders = Object.keys(data[0]);
  const headers = allHeaders.filter((h) => !EXCLUDED_FIELDS.includes(h));

  const csvRows = [];

  // Header satırı
  csvRows.push(headers.join(";"));

  // Veri satırları
  for (const row of data) {
    const values = headers.map((header) => {
      const val = row[header];

      // Boş değerler - boş string olarak bırak (JASP missing value)
      if (val === null || val === undefined) {
        return "";
      }

      // Sayısal değerler - nokta ile ondalık
      if (typeof val === "number") {
        return val.toString();
      }

      // String değerleri kontrol et
      const strVal = String(val);

      // Özel karakterler varsa tırnak içine al
      if (
        strVal.includes(";") ||
        strVal.includes('"') ||
        strVal.includes("\n") ||
        strVal.includes(":")
      ) {
        return `"${strVal.replace(/"/g, '""')}"`;
      }

      return strVal;
    });
    csvRows.push(values.join(";"));
  }

  return csvRows.join("\n");
}

// ============================================================================
// CORS HEADERS
// ============================================================================

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

// ============================================================================
// MAIN HANDLER
// ============================================================================

export const handler = async (event) => {
  // CORS preflight
  if (event.httpMethod === "OPTIONS") {
    return {
      statusCode: 200,
      headers: corsHeaders,
      body: "",
    };
  }

  // Sadece GET metoduna izin ver
  if (event.httpMethod !== "GET") {
    return {
      statusCode: 405,
      headers: corsHeaders,
      body: JSON.stringify({ success: false, error: "Method not allowed" }),
    };
  }

  try {
    console.log("📊 JASP Export başlatılıyor...");
    console.log("   - Alt boyutlar hesaplanacak (H2)");
    console.log("   - Gruplama değişkenleri hesaplanacak (H3)");
    console.log("   - DO_7 (dikkat kontrolü) hariç tutulacak");

    // MongoDB'ye bağlan
    await connectDB();

    // Tüm verileri çek (sadece gerekli alanları seç)
    const responses = await SurveyResponse.find({})
      .select("-__v -updatedAt")
      .lean();

    console.log(`   ✓ ${responses.length} kayıt bulundu`);

    // ETL transformasyonu uygula
    const transformedData = [];
    let filteredCount = 0;
    let validIndex = 0;

    for (let i = 0; i < responses.length; i++) {
      const transformed = transformRecord(responses[i], validIndex);
      if (transformed !== null) {
        transformedData.push(transformed);
        validIndex++;
      } else {
        filteredCount++;
      }
    }

    console.log(`   ✓ ${transformedData.length} kayıt export edildi`);
    console.log(
      `   ⚠️ ${filteredCount} kayıt filtrelendi (dikkat kontrolü başarısız)`
    );

    // Query parametresine göre format belirle
    const format = event.queryStringParameters?.format || "csv";

    if (format === "json") {
      // JSON formatı döndür
      return {
        statusCode: 200,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json; charset=utf-8",
        },
        body: JSON.stringify({
          success: true,
          count: transformedData.length,
          filtered: filteredCount,
          data: transformedData,
          exportDate: new Date().toISOString(),
          columns:
            transformedData.length > 0 ? Object.keys(transformedData[0]) : [],
          metadata: {
            schema: "Golden Dataset v1.0",
            subDimensions: Object.keys(SUB_DIMENSIONS),
            excludedFromDO: ["do_7 (attention check)"],
            excludedColumns: EXCLUDED_FIELDS,
            delimiter: "semicolon (;)",
            decimalSeparator: "dot (.)",
            numericGroupingVariables: ["DO_Level_Code", "GPA_Group_Code"],
            columnOrder: [
              "ID",
              "Demographics (Gender, Age, Class_Level, GPA, GPA_Group_Code)",
              "Key Metrics (Screen_Time_Hours, Sleep_Duration_Hours, Sleep_Quality_Score)",
              "DO Items (DO_1 to DO_33, excluding DO_7)",
              "AE Items (AE_1 to AE_19)",
              "Sub-Dimensions (Sub_Ego_Surfing, Sub_Dependency, Sub_Accessibility, Sub_Content_Loading, Sub_Reference)",
              "Totals & Groups (Total_Dijital_Obezite, Total_Akademik_Erteleme, DO_Level_Code, FoMO_Score)",
            ],
          },
        }),
      };
    }

    // CSV formatı döndür (varsayılan)
    const csvContent = arrayToCSV(transformedData);
    const filename = `jasp_export_${new Date().toISOString().slice(0, 10)}.csv`;

    return {
      statusCode: 200,
      headers: {
        ...corsHeaders,
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
      body: csvContent,
    };
  } catch (error) {
    console.error("Export hatası:", error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({
        success: false,
        error: error.message,
        stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
      }),
    };
  }
};
