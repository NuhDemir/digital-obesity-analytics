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

    return successResponse({
      count: responses.length,
      data: responses,
    });
  } catch (error) {
    console.error("Error in responses function:", error);
    return errorResponse(error.message);
  }
};
