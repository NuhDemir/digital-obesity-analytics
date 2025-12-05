/**
 * Netlify Function: JASP/SPSS Export
 *
 * Bu endpoint MongoDB'deki verileri alır, ETL işlemleri uygular ve
 * JASP/SPSS analizi için optimize edilmiş CSV dosyası döndürür.
 *
 * ÖNEMLİ NOT:
 * - Ters kodlama (Reverse Coding) sync-sheets.js'te MongoDB'ye kaydedilirken ZATEN yapılıyor
 * - DO_REVERSE_ITEMS: [18, 19, 23, 24, 27, 30]
 * - AE_REVERSE_ITEMS: [19]
 * - Bu dosyada tekrar ters kodlama YAPILMAMALI!
 *
 * ETL Kuralları:
 * 1. Filtering: dikkat_kontrolu_gecti === true olanlar
 * 2. Score Calculation: Total_DO, Total_AE, FoMO_Score (veriler zaten ters kodlanmış)
 * 3. Column Renaming: JASP için optimize edilmiş sütun isimleri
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

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Belirtilen alanların ortalamasını hesaplar
 * NOT: Veriler MongoDB'de zaten ters kodlanmış durumda
 */
function calculateAverage(record, prefix, count) {
  let sum = 0;
  let validCount = 0;

  for (let i = 1; i <= count; i++) {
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
 * FoMO skorunu hesaplar (do_11, do_15, do_17 ortalaması)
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
 * Ekran süresini saat:dakika formatına çevirir
 * Örnek: 2.5 => "2:30", 3.75 => "3:45"
 */
function formatScreenTime(hours) {
  if (hours === null || hours === undefined || isNaN(hours)) {
    return null;
  }
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return `${h}:${m.toString().padStart(2, "0")}`;
}

/**
 * Tek bir kayıt için ETL transformasyonu uygular
 * NOT: Ters kodlama MongoDB'ye kaydedilirken sync-sheets.js'te yapılıyor,
 *      burada tekrar yapılmıyor!
 */
function transformRecord(record, index) {
  // 1. FILTERING: Dikkat kontrolü geçmeyenleri atla
  // Eğer alan yoksa, kayıt geçerli kabul edilir
  if (record.dikkat_kontrolu_gecti === false) {
    return null; // Bu kaydı atla
  }

  // 2. SCORE CALCULATIONS (veriler zaten ters kodlanmış durumda)
  // Total Dijital Obezite (33 madde ortalaması - ters kodlama zaten uygulanmış)
  const Total_Dijital_Obezite = calculateAverage(record, "do", 33);

  // Total Akademik Erteleme (19 madde ortalaması - ae_19 zaten ters kodlanmış)
  const Total_Akademik_Erteleme = calculateAverage(record, "ae", 19);

  // FoMO Score (H6 için)
  const FoMO_Score = calculateFoMO(record);

  // 3. COLUMN MAPPING: JASP için optimize edilmiş format
  // Ekran süresini saat:dakika formatına çevir
  const screenTimeFormatted = formatScreenTime(record.ekran_suresi_saat);

  const transformed = {
    ID: index + 1,
    Gender: record.cinsiyet, // 1: Kadın, 2: Erkek
    Gender_Label: record.cinsiyet_label,
    Age: record.yas,
    Class_Level: record.sinif,
    GPA: record.gno, // Sayısal değer (0-4 arası)
    GPA_Group: record.gno_group ?? null, // H3 ANOVA için (Düşük/Orta/Yüksek)
    GPA_Group_Order: record.gno_group_order ?? null,
    Screen_Time_Hours: screenTimeFormatted, // "HH:MM" formatında
    DO_7: record.do_7 ?? null, // Dikkat kontrolü maddesi (orijinal değer)
  };

  // Dijital Obezite maddeleri (DO_1 - DO_33) - zaten ters kodlanmış
  for (let i = 1; i <= 33; i++) {
    transformed[`DO_${i}`] = record[`do_${i}`] ?? null;
  }

  // Akademik Erteleme maddeleri (AE_1 - AE_19) - ae_19 zaten ters kodlanmış
  for (let i = 1; i <= 19; i++) {
    transformed[`AE_${i}`] = record[`ae_${i}`] ?? null;
  }

  // Uyku verileri
  transformed.Sleep_Bedtime = record.uyku_yatis ?? null;
  transformed.Sleep_Latency_Min = record.uyku_dalma_suresi ?? null;
  transformed.Sleep_Waketime = record.uyku_kalkis ?? null;
  transformed.Sleep_Duration_Hours = record.uyku_suresi ?? null;
  transformed.Sleep_Quality_Score = record.uyku_kalitesi ?? null; // 1-4 scale

  // Hesaplanmış skorlar
  transformed.Total_Dijital_Obezite = Total_Dijital_Obezite;
  transformed.Total_Akademik_Erteleme = Total_Akademik_Erteleme;
  transformed.DO_Level = record.do_level ?? null; // H3 ANOVA için (Düşük/Orta/Yüksek)
  transformed.DO_Level_Order = record.do_level_order ?? null;
  transformed.FoMO_Score = FoMO_Score;

  // Dikkat kontrolü bilgisi
  transformed.Attention_Check_Passed = record.dikkat_kontrolu_gecti ? 1 : 0;

  return transformed;
}

/**
 * Array'i JASP uyumlu CSV string'e dönüştürür
 * - Virgül ayracı kullanır (JASP standart)
 * - Sayısal değerler korunur
 * - String değerler tırnak içinde
 */
function arrayToCSV(data) {
  if (!data || data.length === 0) {
    return "";
  }

  const headers = Object.keys(data[0]);
  const csvRows = [];

  // Header satırı
  csvRows.push(headers.join(","));

  // Veri satırları
  for (const row of data) {
    const values = headers.map((header) => {
      const val = row[header];

      // Boş değerler
      if (val === null || val === undefined) {
        return "";
      }

      // Sayısal değerler - olduğu gibi döndür (JASP için)
      if (typeof val === "number") {
        return val;
      }

      // String değerleri tırnak içine al
      // Özellikle virgül, tırnak veya yeni satır içerenler için
      const strVal = String(val);
      if (
        strVal.includes(",") ||
        strVal.includes('"') ||
        strVal.includes("\n") ||
        strVal.includes(":")
      ) {
        return `"${strVal.replace(/"/g, '""')}"`;
      }
      return strVal;
    });
    csvRows.push(values.join(","));
  }

  return csvRows.join("\n");
}

// ============================================================================
// CORS HEADERS
// ============================================================================

const headers = {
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
      headers,
      body: "",
    };
  }

  // Sadece GET metoduna izin ver
  if (event.httpMethod !== "GET") {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ success: false, error: "Method not allowed" }),
    };
  }

  try {
    console.log("📊 JASP Export başlatılıyor...");

    // MongoDB'ye bağlan
    await connectDB();

    // Tüm verileri çek
    const responses = await SurveyResponse.find({}).lean();
    console.log(`   ✓ ${responses.length} kayıt bulundu`);

    // ETL transformasyonu uygula
    const transformedData = [];
    let filteredCount = 0;

    for (let i = 0; i < responses.length; i++) {
      const transformed = transformRecord(responses[i], i);
      if (transformed !== null) {
        transformedData.push(transformed);
      } else {
        filteredCount++;
      }
    }

    console.log(`   ✓ ${transformedData.length} kayıt export edildi`);
    console.log(`   ⚠️ ${filteredCount} kayıt filtrelendi (dikkat kontrolü)`);

    // Query parametresine göre format belirle
    const format = event.queryStringParameters?.format || "csv";

    if (format === "json") {
      // JSON formatı döndür
      return {
        statusCode: 200,
        headers: {
          ...headers,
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
        }),
      };
    }

    // CSV formatı döndür (varsayılan)
    const csvContent = arrayToCSV(transformedData);

    return {
      statusCode: 200,
      headers: {
        ...headers,
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="jasp_export_${new Date()
          .toISOString()
          .slice(0, 10)}.csv"`,
      },
      body: csvContent,
    };
  } catch (error) {
    console.error("Export hatası:", error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ success: false, error: error.message }),
    };
  }
};
