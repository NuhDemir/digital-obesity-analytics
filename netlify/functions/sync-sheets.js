/**
 * Netlify Function: Google Sheets yenileme
 *
 * Artık MongoDB yok: veriler her istekte Google Sheets'ten (önbellekli) okunur.
 * Bu endpoint önbelleği temizleyip Sheets'ten taze veri çeker.
 *
 *   POST /.netlify/functions/sync-sheets
 */

import { getSurveySnapshot } from "./utils/surveyStore.js";
import { headers } from "./utils/response.js";

export async function handler(event) {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: "" };
  }

  try {
    const snap = await getSurveySnapshot({ force: true });
    const fromSheets = snap.source === "google_sheets";

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        message: fromSheets
          ? "Veriler Google Sheets'ten yenilendi"
          : "Google Sheets'e erişilemedi, yerel CSV kullanıldı",
        dataSource: fromSheets ? "Google Sheets" : "Local CSV Fallback",
        stats: {
          insertedRecords: snap.data.length,
          totalInDB: snap.data.length,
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
