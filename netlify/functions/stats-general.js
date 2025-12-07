import { StatisticsService } from "./services/StatisticsService.js";
import { successResponse, errorResponse, handleOptions } from "./utils/response.js";

export const handler = async (event) => {
  if (event.httpMethod === "OPTIONS") return handleOptions();
  if (event.httpMethod !== "GET") return errorResponse("Method not allowed", 405);

  try {
    const result = await StatisticsService.getGeneralStats();
    return successResponse(result);
  } catch (error) {
    console.error("General Stats Error:", error);
    return errorResponse(error.message, 500);
  }
};
