/**
 * Netlify Serverless Function: distribution
 * GET /.netlify/functions/distribution?field=cinsiyet_label - Belirli bir alanın dağılımını getir
 */

import { getSurveyResponses } from "./utils/surveyStore.js";
import { countBy } from "./utils/aggregate.js";
import {
  successResponse,
  errorResponse,
  handleOptions,
} from "./utils/response.js";

const ALLOWED_FIELDS = [
  "cinsiyet_label",
  "sinif",
  "yas",
  "total_dijital_obezite",
  "total_akademik_erteleme",
  "ekran_suresi_saat",
];

export const handler = async (event) => {
  // CORS preflight
  if (event.httpMethod === "OPTIONS") {
    return handleOptions();
  }

  if (event.httpMethod !== "GET") {
    return errorResponse("Method not allowed", 405);
  }

  try {
    const field = event.queryStringParameters?.field;

    if (!field) {
      return errorResponse(
        `Alan parametresi gerekli. İzin verilenler: ${ALLOWED_FIELDS.join(
          ", "
        )}`,
        400
      );
    }

    if (!ALLOWED_FIELDS.includes(field)) {
      return errorResponse(
        `Geçersiz alan. İzin verilenler: ${ALLOWED_FIELDS.join(", ")}`,
        400
      );
    }

    const rows = await getSurveyResponses();
    const distribution = countBy(rows, field, "value");

    return successResponse({
      field,
      data: distribution,
    });
  } catch (error) {
    console.error("Error in distribution function:", error);
    return errorResponse(error.message);
  }
};
