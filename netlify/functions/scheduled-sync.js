/**
 * Netlify Scheduled Function: Auto Sync Google Sheets
 *
 * Her saat başı otomatik olarak Google Sheets'ten verileri MongoDB'ye senkronize eder.
 *
 * Netlify'da Scheduled Functions kullanılır:
 * https://docs.netlify.com/functions/scheduled-functions/
 */

import { handler as syncHandler } from "./sync-sheets.js";

// Netlify scheduled function config
export const config = {
  schedule: "@hourly", // Her saat başı çalışır
};

export async function handler(event, context) {
  console.log("⏰ Zamanlanmış senkronizasyon başlatılıyor...");

  // sync-sheets handler'ını çağır (secret bypass ile)
  const mockEvent = {
    httpMethod: "POST",
    queryStringParameters: {
      secret: process.env.SYNC_SECRET || "",
    },
  };

  try {
    const result = await syncHandler(mockEvent, context);
    console.log("✅ Zamanlanmış senkronizasyon tamamlandı:", result.body);
    return result;
  } catch (error) {
    console.error("❌ Zamanlanmış senkronizasyon hatası:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({ success: false, error: error.message }),
    };
  }
}
