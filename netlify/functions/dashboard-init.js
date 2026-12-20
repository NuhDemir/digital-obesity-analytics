/**
 * CRITICAL: Dashboard Initialization Endpoint (BFF Pattern)
 *
 * PRODUCTION FIX: Single aggregated endpoint to prevent "Connection Storm"
 *
 * PURPOSE:
 * - Replaces 8 separate API calls with 1 aggregated request
 * - Reduces MongoDB connection attempts from 8 to 1
 * - Eliminates ETIMEOUT errors caused by parallel cold starts
 *
 * ARCHITECTURE:
 * - Uses Promise.all to fetch ALL dashboard data in parallel
 * - Single DB connection shared across all queries
 * - Returns comprehensive payload for entire dashboard
 *
 * USAGE:
 * Frontend calls this ONCE on app init, caches result in localStorage
 */

import { getSurveySnapshot } from "./utils/surveyStore.js";
import { headers } from "./utils/response.js";
import { StatisticsService } from "./services/StatisticsService.js";
import { HypothesisService } from "./services/HypothesisService.js";

export const handler = async (event, context) => {
  // Lambda optimization: Reuse connections
  context.callbackWaitsForEmptyEventLoop = false;

  const startTime = Date.now();

  try {
    console.log("[DASHBOARD-INIT] 🚀 Starting aggregated data fetch...");

    // Google Sheets verisini bir kez çek (sonraki çağrılar önbellekten)
    const force = event?.queryStringParameters?.fresh === "1";
    const snapshot = await getSurveySnapshot({ force });
    console.log(`[DASHBOARD-INIT] ✓ ${snapshot.data.length} kayıt (${snapshot.source})`);

    // PARALLEL FETCH: All data in one go
    const [
      responses,
      generalStats,
      h1Data,
      h2Data,
      h3Data,
      h4Data,
      h5Data,
      h6Data,
    ] = await Promise.all([
      // Responses (single query, reused below)
      Promise.resolve(snapshot.data),

      // General Stats
      StatisticsService.getGeneralStats(),

      // H1: Correlation
      HypothesisService.getH1Analysis(),

      // H2: Regression
      HypothesisService.getH2Analysis(),

      // H3: Difference Tests
      HypothesisService.getH3Analysis(),

      // H4: Mediation
      HypothesisService.getH4Analysis(),

      // H5: Threshold
      HypothesisService.getH5Analysis(),

      // H6: Moderation
      HypothesisService.getH6Analysis(),
    ]);

    const duration = Date.now() - startTime;
    console.log(`[DASHBOARD-INIT] ✓ All data fetched in ${duration}ms`);

    // COMPREHENSIVE RESPONSE
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        meta: {
          timestamp: new Date().toISOString(),
          duration: `${duration}ms`,
          version: "2.0.0",
          dataSource: snapshot.source,
          dataFetchedAt: new Date(snapshot.fetchedAt).toISOString(),
        },
        data: {
          responses: {
            count: responses.length,
            data: responses,
          },
          generalStats,
          hypotheses: {
            h1: h1Data,
            h2: h2Data,
            h3: h3Data,
            h4: h4Data,
            h5: h5Data,
            h6: h6Data,
          },
        },
      }),
    };
  } catch (error) {
    const duration = Date.now() - startTime;
    console.error(`[DASHBOARD-INIT] ✗ FAILED after ${duration}ms:`, error);

    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        success: false,
        error: error.message,
        duration: `${duration}ms`,
      }),
    };
  }
};
