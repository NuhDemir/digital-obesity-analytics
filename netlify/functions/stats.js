/**
 * Netlify Serverless Function: stats
 * GET /.netlify/functions/stats - İstatistikleri getir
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

    // Genel istatistikler
    const stats = await SurveyResponse.aggregate([
      {
        $group: {
          _id: null,
          totalResponses: { $sum: 1 },
          avgDigitalObesity: { $avg: "$total_dijital_obezite" },
          avgProcrastination: { $avg: "$total_akademik_erteleme" },
          avgScreenTime: { $avg: "$ekran_suresi_saat" },
          minDigitalObesity: { $min: "$total_dijital_obezite" },
          maxDigitalObesity: { $max: "$total_dijital_obezite" },
          minProcrastination: { $min: "$total_akademik_erteleme" },
          maxProcrastination: { $max: "$total_akademik_erteleme" },
          stdDevDigitalObesity: { $stdDevPop: "$total_dijital_obezite" },
          stdDevProcrastination: { $stdDevPop: "$total_akademik_erteleme" },
        },
      },
      {
        $project: {
          _id: 0,
          totalResponses: 1,
          avgDigitalObesity: { $round: ["$avgDigitalObesity", 2] },
          avgProcrastination: { $round: ["$avgProcrastination", 2] },
          avgScreenTime: { $round: ["$avgScreenTime", 2] },
          minDigitalObesity: 1,
          maxDigitalObesity: 1,
          minProcrastination: 1,
          maxProcrastination: 1,
          stdDevDigitalObesity: { $round: ["$stdDevDigitalObesity", 2] },
          stdDevProcrastination: { $round: ["$stdDevProcrastination", 2] },
        },
      },
    ]);

    // Cinsiyet dağılımı
    const genderDistribution = await SurveyResponse.aggregate([
      {
        $group: {
          _id: "$cinsiyet_label",
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          gender: "$_id",
          count: 1,
          _id: 0,
        },
      },
    ]);

    // Sınıf dağılımı
    const classDistribution = await SurveyResponse.aggregate([
      {
        $group: {
          _id: "$sinif",
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          class: "$_id",
          count: 1,
          _id: 0,
        },
      },
    ]);

    return successResponse({
      data: {
        overall: stats[0] || {},
        genderDistribution,
        classDistribution,
      },
    });
  } catch (error) {
    console.error("Error in stats function:", error);
    return errorResponse(error.message);
  }
};
