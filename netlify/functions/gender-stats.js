/**
 * Netlify Serverless Function: gender-stats
 * GET /.netlify/functions/gender-stats - Cinsiyete göre detaylı istatistikler
 */

import { getSurveyResponses } from "./utils/surveyStore.js";
import { scoreStats, groupBy, summarize, round } from "./utils/aggregate.js";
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

    const stats = [...groupBy(rows, "cinsiyet_label").entries()]
      .map(([gender, list]) => ({
        gender,
        count: list.length,
        ...scoreStats(list),
        avgAge: round(summarize(list, "yas").avg, 1),
        avgGPA: round(summarize(list, "gno").avg),
      }))
      .sort((a, b) => String(a.gender).localeCompare(String(b.gender)));

    return successResponse({ data: stats });
  } catch (error) {
    console.error("Error in gender-stats function:", error);
    return errorResponse(error.message);
  }
};
