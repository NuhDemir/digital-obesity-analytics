/**
 * CORS ve Response yardımcı fonksiyonları
 */

export const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Content-Type": "application/json",
};

export function successResponse(data, statusCode = 200) {
  return {
    statusCode,
    headers,
    body: JSON.stringify({
      success: true,
      data: data,
    }),
  };
}

export function errorResponse(message, statusCode = 500) {
  return {
    statusCode,
    headers,
    body: JSON.stringify({
      success: false,
      error: message,
    }),
  };
}

export function handleOptions() {
  return {
    statusCode: 200,
    headers,
    body: "",
  };
}
