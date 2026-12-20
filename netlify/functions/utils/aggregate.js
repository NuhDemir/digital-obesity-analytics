/**
 * MongoDB $group benzeri basit bellek içi aggregation yardımcıları
 */

const nums = (rows, key) =>
  rows.map((r) => r[key]).filter((v) => v != null && !isNaN(v)).map(Number);

const round = (v, d = 2) => (v == null ? null : Math.round(v * 10 ** d) / 10 ** d);

export function summarize(rows, key) {
  const v = nums(rows, key);
  if (v.length === 0) return { avg: null, min: null, max: null, stdDevPop: null };
  const avg = v.reduce((a, b) => a + b, 0) / v.length;
  const variance = v.reduce((a, b) => a + (b - avg) ** 2, 0) / v.length;
  return {
    avg,
    min: Math.min(...v),
    max: Math.max(...v),
    stdDevPop: Math.sqrt(variance),
  };
}

export function groupBy(rows, key) {
  const map = new Map();
  for (const r of rows) {
    const k = r[key] ?? null;
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(r);
  }
  return map;
}

export function countBy(rows, key, valueName = "value") {
  return [...groupBy(rows, key).entries()]
    .map(([k, list]) => ({ [valueName]: k, count: list.length }))
    .sort((a, b) => (a[valueName] > b[valueName] ? 1 : a[valueName] < b[valueName] ? -1 : 0));
}

export function scoreStats(rows) {
  const d = summarize(rows, "total_dijital_obezite");
  const p = summarize(rows, "total_akademik_erteleme");
  return {
    avgDigitalObesity: round(d.avg),
    avgProcrastination: round(p.avg),
    avgScreenTime: round(summarize(rows, "ekran_suresi_saat").avg),
    minDigitalObesity: d.min,
    maxDigitalObesity: d.max,
    minProcrastination: p.min,
    maxProcrastination: p.max,
    stdDevDigitalObesity: round(d.stdDevPop),
    stdDevProcrastination: round(p.stdDevPop),
  };
}

export { round };
