/**
 * Ham anket satırlarından sitede gösterilen bütün sayıları türetir (saf fonksiyon).
 * Metinlerdeki sayılar buradan gelir; elle yazılmış sonuç yoktur.
 * H2, H3 ve H4 katsayıları API'den (JASP çıktısı) gelir.
 */
import {
  isNum,
  mean,
  median,
  share,
  pearson,
  linearFit,
  correlationTest,
  fisherZDiff,
} from "@/shared/lib/stats";
import { ITEM_TEXT } from "./itemText";

const SCREEN_BINS = [
  [0, 2, "0–2"],
  [2, 4, "2–4"],
  [4, 6, "4–6"],
  [6, 8, "6–8"],
  [8, 10, "8–10"],
  [10, Infinity, "10+"],
];
const FOMO_ITEMS = ["do_11", "do_15", "do_17"];
const FOMO_CUT = 3.5;

const column = (rows, k) => rows.filter((r) => isNum(r[k])).map((r) => Number(r[k]));
const complete = (rows, ...keys) => rows.filter((r) => keys.every((k) => isNum(r[k])));

function rankItems(rows, prefix) {
  return Object.keys(rows[0])
    .filter((k) => new RegExp(`^${prefix}_\\d+$`).test(k))
    .map((code) => ({ code, mean: mean(column(rows, code)), text: ITEM_TEXT[code] }))
    .filter((i) => i.mean != null)
    .sort((a, b) => b.mean - a.mean);
}

function correlationOf(rows, kx, ky) {
  const r = pearson(
    rows.map((x) => Number(x[kx])),
    rows.map((x) => Number(x[ky]))
  );
  return { r, n: rows.length, ...correlationTest(r, rows.length) };
}

function screenAndSleep(rows) {
  const screen = column(rows, "ekran_suresi_saat");
  const sleep = column(rows, "uyku_suresi");
  const screenMean = mean(screen);
  const sleepMean = mean(sleep);
  return {
    screen: {
      mean: screenMean,
      median: median(screen),
      over6: share(screen, (v) => v >= 6),
      over4: share(screen, (v) => v >= 4),
      awakeShare: sleepMean ? screenMean / (24 - sleepMean) : null,
    },
    sleep: { mean: sleepMean, under7: share(sleep, (v) => v < 7) },
  };
}

function h1(rows) {
  const pairs = complete(rows, "total_dijital_obezite", "total_akademik_erteleme");
  const test = correlationOf(pairs, "total_dijital_obezite", "total_akademik_erteleme");
  const scatter = complete(rows, "do_ortalama", "ae_ortalama").map((r) => ({
    x: Number(r.do_ortalama),
    y: Number(r.ae_ortalama),
  }));
  return { ...test, r2: test.r * test.r, scatter, fit: linearFit(scatter), pairs };
}

function h5(rows) {
  const pairs = complete(rows, "ekran_suresi_saat", "ae_ortalama");
  const bins = SCREEN_BINS.map(([a, b, label]) => {
    const g = pairs.filter((r) => r.ekran_suresi_saat >= a && r.ekran_suresi_saat < b);
    return { label, n: g.length, ae: mean(g.map((r) => Number(r.ae_ortalama))) };
  });
  return { bins, rScreenAE: correlationOf(pairs, "ekran_suresi_saat", "ae_ortalama").r };
}

function h6(pairs) {
  const withFomo = pairs
    .map((r) => {
      const v = FOMO_ITEMS.map((k) => r[k]).filter(isNum).map(Number);
      return v.length >= 2 ? { ...r, fomo: mean(v) } : null;
    })
    .filter(Boolean);
  const group = (f) => correlationOf(withFomo.filter(f), "total_dijital_obezite", "total_akademik_erteleme");
  const low = group((x) => x.fomo <= FOMO_CUT);
  const high = group((x) => x.fomo > FOMO_CUT);
  return { low, high, ...fisherZDiff(low, high) };
}

export function computeStudy(rows, hypotheses) {
  if (!Array.isArray(rows) || rows.length === 0) return null;

  const levels = rows.reduce((acc, r) => {
    if (r.do_level) acc[r.do_level] = (acc[r.do_level] || 0) + 1;
    return acc;
  }, {});
  const itemMean = (k) => mean(column(rows, k));
  const first = h1(rows);
  const { pairs, ...h1Result } = first;
  const threshold = h5(rows);

  return {
    n: rows.length,
    sample: {
      female: rows.filter((r) => r.cinsiyet === 1).length,
      male: rows.filter((r) => r.cinsiyet === 2).length,
      age: mean(column(rows, "yas")),
      classes: [1, 2, 3, 4].map((c) => ({ c, n: rows.filter((r) => r.sinif === c).length })),
    },
    ...screenAndSleep(rows),
    doMean: mean(column(rows, "do_ortalama")),
    aeMean: mean(column(rows, "ae_ortalama")),
    levels,
    doItems: rankItems(rows, "do"),
    aeItems: rankItems(rows, "ae"),
    itemMean,
    rScreenAE: threshold.rScreenAE,
    h1: h1Result,
    h2: hypotheses?.h2 ?? null,
    h3: hypotheses?.h3 ?? null,
    h4: hypotheses?.h4 ?? null,
    h5: { bins: threshold.bins },
    h6: h6(pairs),
  };
}
