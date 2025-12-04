/**
 * Netlify Serverless Function: gender-stats
 * GET /.netlify/functions/gender-stats - Cinsiyete göre detaylı istatistikler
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

    const stats = await SurveyResponse.aggregate([
      {
        $group: {
          _id: "$cinsiyet_label",
          count: { $sum: 1 },
          avgDigitalObesity: { $avg: "$total_dijital_obezite" },
          avgProcrastination: { $avg: "$total_akademik_erteleme" },
          avgScreenTime: { $avg: "$ekran_suresi_saat" },
          minDigitalObesity: { $min: "$total_dijital_obezite" },
          maxDigitalObesity: { $max: "$total_dijital_obezite" },
          minProcrastination: { $min: "$total_akademik_erteleme" },
          maxProcrastination: { $max: "$total_akademik_erteleme" },
          stdDevDigitalObesity: { $stdDevPop: "$total_dijital_obezite" },
          stdDevProcrastination: { $stdDevPop: "$total_akademik_erteleme" },
          avgAge: { $avg: "$yas" },
          avgGPA: { $avg: "$gno" },
        },
      },
      {
        $project: {
          gender: "$_id",
          count: 1,
          avgDigitalObesity: { $round: ["$avgDigitalObesity", 2] },
          avgProcrastination: { $round: ["$avgProcrastination", 2] },
          avgScreenTime: { $round: ["$avgScreenTime", 2] },
          minDigitalObesity: 1,
          maxDigitalObesity: 1,
          minProcrastination: 1,
          maxProcrastination: 1,
          stdDevDigitalObesity: { $round: ["$stdDevDigitalObesity", 2] },
          stdDevProcrastination: { $round: ["$stdDevProcrastination", 2] },
          avgAge: { $round: ["$avgAge", 1] },
          avgGPA: { $round: ["$avgGPA", 2] },
          _id: 0,
        },
      },
      { $sort: { gender: 1 } },
    ]);

    return successResponse({
      data: stats,
    });
  } catch (error) {
    console.error("Error in gender-stats function:", error);
    return errorResponse(error.message);
  }
};
