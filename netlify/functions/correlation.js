/**
 * Netlify Serverless Function: correlation
 * GET /.netlify/functions/correlation - Dijital Obezite ve Akademik Erteleme korelasyonu için veri
 */

import { connectDB } from "./utils/db.js";
import SurveyResponse from "./utils/SurveyResponse.js";
import {
  successResponse,
  errorResponse,
  handleOptions,
} from "./utils/response.js";

export const handler = async (event) => {
  // CORS preflight
  if (event.httpMethod === "OPTIONS") {
    return handleOptions();
  }

  if (event.httpMethod !== "GET") {
    return errorResponse("Method not allowed", 405);
  }

  try {
    await connectDB();

    const data = await SurveyResponse.find(
      {
        total_dijital_obezite: { $ne: null },
        total_akademik_erteleme: { $ne: null },
      },
      {
        total_dijital_obezite: 1,
        total_akademik_erteleme: 1,
        cinsiyet_label: 1,
        ekran_suresi_saat: 1,
        yas: 1,
        sinif: 1,
        gno: 1,
        _id: 0,
      }
    ).lean();

    // Pearson korelasyon katsayısını hesapla
    const n = data.length;
    if (n < 2) {
      return successResponse({
        count: n,
        correlation: null,
        message: "Yeterli veri yok",
        data,
      });
    }

    const sumX = data.reduce((acc, d) => acc + d.total_dijital_obezite, 0);
    const sumY = data.reduce((acc, d) => acc + d.total_akademik_erteleme, 0);
    const sumXY = data.reduce(
      (acc, d) => acc + d.total_dijital_obezite * d.total_akademik_erteleme,
      0
    );
    const sumX2 = data.reduce(
      (acc, d) => acc + d.total_dijital_obezite * d.total_dijital_obezite,
      0
    );
    const sumY2 = data.reduce(
      (acc, d) => acc + d.total_akademik_erteleme * d.total_akademik_erteleme,
      0
    );

    const numerator = n * sumXY - sumX * sumY;
    const denominator = Math.sqrt(
      (n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY)
    );

    const correlation = denominator !== 0 ? numerator / denominator : 0;

    return successResponse({
      count: n,
      correlation: Math.round(correlation * 1000) / 1000,
      correlationInterpretation: getCorrelationInterpretation(correlation),
      data,
    });
  } catch (error) {
    console.error("Error in correlation function:", error);
    return errorResponse(error.message);
  }
};

function getCorrelationInterpretation(r) {
  const absR = Math.abs(r);
  const direction = r >= 0 ? "pozitif" : "negatif";

  if (absR < 0.1) return "ihmal edilebilir";
  if (absR < 0.3) return `zayıf ${direction}`;
  if (absR < 0.5) return `orta ${direction}`;
  if (absR < 0.7) return `güçlü ${direction}`;
  return `çok güçlü ${direction}`;
}
