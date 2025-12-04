/**
 * Netlify Serverless Function: distribution
 * GET /.netlify/functions/distribution?field=cinsiyet_label - Belirli bir alanın dağılımını getir
 */

import { connectDB } from "./utils/db.js";
import SurveyResponse from "./utils/SurveyResponse.js";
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

    await connectDB();

    const distribution = await SurveyResponse.aggregate([
      {
        $group: {
          _id: `$${field}`,
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          value: "$_id",
          count: 1,
          _id: 0,
        },
      },
    ]);

    return successResponse({
      field,
      data: distribution,
    });
  } catch (error) {
    console.error("Error in distribution function:", error);
    return errorResponse(error.message);
  }
};
