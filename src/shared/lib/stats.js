/** Saf istatistik yardımcıları (yan etkisiz, test edilebilir). */
export const isNum = (v) => v != null && v !== "" && !Number.isNaN(Number(v));

export const mean = (a) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : null);

export const median = (a) => {
  if (!a.length) return null;
  const s = [...a].sort((x, y) => x - y);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

export const share = (arr, predicate) => (arr.length ? arr.filter(predicate).length / arr.length : null);

export function pearson(x, y) {
  const n = x.length;
  if (n < 3) return null;
  const mx = mean(x);
  const my = mean(y);
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (let i = 0; i < n; i++) {
    sxy += (x[i] - mx) * (y[i] - my);
    sxx += (x[i] - mx) ** 2;
    syy += (y[i] - my) ** 2;
  }
  return sxy / Math.sqrt(sxx * syy);
}

/** En küçük kareler doğrusu */
export function linearFit(points) {
  const mx = mean(points.map((p) => p.x));
  const my = mean(points.map((p) => p.y));
  const slope =
    points.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0) / points.reduce((s, p) => s + (p.x - mx) ** 2, 0);
  return { slope, intercept: my - slope * mx };
}

/** Standart normal kümülatif dağılım (Abramowitz–Stegun 7.1.26) */
export function normCdf(z) {
  const t = 1 / (1 + (0.3275911 * Math.abs(z)) / Math.SQRT2);
  const y =
    1 -
    ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
      t *
      Math.exp(-(z * z) / 2);
  return z >= 0 ? (1 + y) / 2 : (1 - y) / 2;
}

export const twoTailedFromZ = (z) => 2 * (1 - normCdf(Math.abs(z)));

/** Korelasyonun anlamlılığı: büyük n için t ≈ z yaklaşımı */
export function correlationTest(r, n) {
  const t = (r * Math.sqrt(n - 2)) / Math.sqrt(1 - r * r);
  return { t, p: twoTailedFromZ(t) };
}

/** İki bağımsız korelasyonun farkı (Fisher z) */
export function fisherZDiff(a, b) {
  const z = (Math.atanh(a.r) - Math.atanh(b.r)) / Math.sqrt(1 / (a.n - 3) + 1 / (b.n - 3));
  return { z, p: twoTailedFromZ(z) };
}
