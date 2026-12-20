/** Türkçe sayı biçimlendirme. Bütün ekran metinleri bu üç fonksiyondan geçer. */
export const fmt = (v, d = 2) =>
  v == null || Number.isNaN(v)
    ? "—"
    : Number(v).toLocaleString("tr-TR", { minimumFractionDigits: d, maximumFractionDigits: d });

export const pct = (v, d = 0) => (v == null ? "—" : `%${fmt(v * 100, d)}`);

export const pval = (p) => {
  if (p == null || Number.isNaN(p)) return "—";
  if (p < 0.001) return "p < ,001";
  return `p = ${fmt(p, 3).replace(/^0/, "")}`;
};

export const pad = (n, len = 2) => String(n).padStart(len, "0");
