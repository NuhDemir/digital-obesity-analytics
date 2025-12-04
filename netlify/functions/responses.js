/**
 * Netlify Serverless Function: responses
 * GET /.netlify/functions/responses - Tüm anket yanıtlarını getir
 */

import { connectDB } from "./utils/db.js";
import SurveyResponse from "./utils/SurveyResponse.js";
import {
  successResponse,
  errorResponse,
  handleOptions,
} from "./utils/response.js";

/**
 * Hesaplanan alanları ekler (H4, H5, H6 hipotezleri için gerekli)
 * @param {Object} row - DB'den gelen ham veri
 * @returns {Object} - Hesaplanmış alanlarla zenginleştirilmiş veri
 */
function enrichDataWithCalculatedFields(row) {
  const enriched = { ...row };

  // =========================================================================
  // PSQI Genel Kalite (H4 için) - uyku_kalitesi alanından
  // =========================================================================
  if (enriched.uyku_kalitesi != null && !isNaN(enriched.uyku_kalitesi)) {
    enriched.psqi_genel_kalite = Number(enriched.uyku_kalitesi);
    enriched.sleep_score = Number(enriched.uyku_kalitesi);
  } else {
    enriched.psqi_genel_kalite = null;
    enriched.sleep_score = null;
  }

  // =========================================================================
  // Ekran Süresi Gruplama (H5 için)
  // =========================================================================
  const screenTime = enriched.ekran_suresi_saat;
  if (screenTime != null && !isNaN(screenTime)) {
    const st = Number(screenTime);
    if (st < 2) {
      enriched.screen_time_group = "0-2 Saat";
      enriched.screen_time_group_order = 1;
    } else if (st < 4) {
      enriched.screen_time_group = "2-4 Saat";
      enriched.screen_time_group_order = 2;
    } else if (st < 6) {
      enriched.screen_time_group = "4-6 Saat";
      enriched.screen_time_group_order = 3;
    } else {
      enriched.screen_time_group = "6+ Saat";
      enriched.screen_time_group_order = 4;
    }
    enriched.screen_time_squared = st * st;
  } else {
    enriched.screen_time_group = null;
    enriched.screen_time_group_order = null;
    enriched.screen_time_squared = null;
  }

  // =========================================================================
  // FoMO Skoru ve Gruplama (H6 için)
  // FoMO Proxy: do_11, do_15, do_17 maddelerinin ortalaması
  // =========================================================================
  const fomoItems = [enriched.do_11, enriched.do_15, enriched.do_17];
  const validFomoItems = fomoItems
    .filter((v) => v != null && !isNaN(v))
    .map(Number);

  if (validFomoItems.length >= 2) {
    const fomoSum = validFomoItems.reduce((sum, v) => sum + v, 0);
    enriched.fomo_score = fomoSum / validFomoItems.length;

    // FoMO Gruplama: > 3.5 = Yüksek FoMO, <= 3.5 = Düşük FoMO
    if (enriched.fomo_score > 3.5) {
      enriched.fomo_group = "Yüksek FoMO (Kaygılı)";
    } else {
      enriched.fomo_group = "Düşük FoMO (Rahat)";
    }
  } else {
    enriched.fomo_score = null;
    enriched.fomo_group = null;
  }

  return enriched;
}

export const handler = async (event) => {
  // CORS preflight
  if (event.httpMethod === "OPTIONS") {
    return handleOptions();
  }

  // Sadece GET metoduna izin ver
  if (event.httpMethod !== "GET") {
    return errorResponse("Method not allowed", 405);
  }

  try {
    await connectDB();

    const responses = await SurveyResponse.find({}).lean();

    // Hesaplanan alanları ekle
    const enrichedResponses = responses.map(enrichDataWithCalculatedFields);

    return successResponse({
      count: enrichedResponses.length,
      data: enrichedResponses,
    });
  } catch (error) {
    console.error("Error in responses function:", error);
    return errorResponse(error.message);
  }
};
