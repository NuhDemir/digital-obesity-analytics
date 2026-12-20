/**
 * Netlify Serverless Function: stats
 * GET /.netlify/functions/stats - İstatistikleri getir (Google Sheets kaynaklı)
 */

import { getSurveyResponses } from "./utils/surveyStore.js";
import { scoreStats, countBy } from "./utils/aggregate.js";
import {
  successResponse,
  errorResponse,
  handleOptions,
} from "./utils/response.js";

export const handler = async (event) => {
  if (event.httpMethod === "OPTIONS") return handleOptions();
  if (event.httpMethod !== "GET") return errorResponse("Method not allowed", 405);

  try {
    const rows = await getSurveyResponses();

    return successResponse({
      data: {
        overall: { totalResponses: rows.length, ...scoreStats(rows) },
        genderDistribution: countBy(rows, "cinsiyet_label", "gender"),
        classDistribution: countBy(rows, "sinif", "class"),
      },
    });
  } catch (error) {
    console.error("Error in stats function:", error);
    return errorResponse(error.message);
  }
};
