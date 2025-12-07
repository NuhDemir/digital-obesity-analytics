import { HypothesisService } from "./services/HypothesisService.js";
import {
  successResponse,
  errorResponse,
  handleOptions,
} from "./utils/response.js";

export const handler = async (event) => {
  if (event.httpMethod === "OPTIONS") return handleOptions();
  if (event.httpMethod !== "GET")
    return errorResponse("Method not allowed", 405);

  try {
    const result = await HypothesisService.getH3Analysis();
    return successResponse(result);
  } catch (error) {
    console.error("H3 Analysis Error:", error);
    return errorResponse(error.message, 500);
  }
};
