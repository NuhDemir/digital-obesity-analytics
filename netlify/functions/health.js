/**
 * Netlify Serverless Function: health
 * GET /.netlify/functions/health - Sağlık kontrolü (veri kaynağı: Google Sheets)
 */

import { getSurveySnapshot } from "./utils/surveyStore.js";
import {
  successResponse,
  errorResponse,
  handleOptions,
} from "./utils/response.js";

export const handler = async (event) => {
  if (event.httpMethod === "OPTIONS") return handleOptions();
  if (event.httpMethod !== "GET") return errorResponse("Method not allowed", 405);

  try {
    const snap = await getSurveySnapshot();
    return successResponse({
      status: "ok",
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || "production",
      dataSource: snap.source,
      records: snap.data.length,
    });
  } catch (error) {
    return successResponse(
      {
        status: "error",
        timestamp: new Date().toISOString(),
        error: error.message,
      },
      503
    );
  }
};
