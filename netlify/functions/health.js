/**
 * Netlify Serverless Function: health
 * GET /.netlify/functions/health - Sağlık kontrolü
 */

import { connectDB } from "./utils/db.js";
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

    return successResponse({
      status: "ok",
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || "production",
      database: "connected",
    });
  } catch (error) {
    return successResponse(
      {
        status: "error",
        timestamp: new Date().toISOString(),
        database: "disconnected",
        error: error.message,
      },
      503
    );
  }
};
