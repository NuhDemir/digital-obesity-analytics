/**
 * Hipotez → grafik eşlemesi. Grafik bileşenleri genel amaçlıdır (veri şekli
 * bilmezler); bu dosya study nesnesini onların beklediği şekle çevirir.
 */
import React from "react";
import { fmt, pval } from "@/shared/lib/format";
import { ScatterPlot } from "./ScatterPlot";
import { HorizontalBars } from "./HorizontalBars";
import { Columns } from "./Columns";
import { PathDiagram } from "./PathDiagram";
import "./charts.css";

const REGISTRY = {
  h1: (s, tall) => (
    <ScatterPlot data={s.h1.scatter} fit={s.h1.fit} xLabel="Dijital obezite (1–5)" yLabel="Erteleme" tall={tall} />
  ),
  h2: (s, tall) => (
    <HorizontalBars
      tall={tall}
      domain={[-0.1, 0.4]}
      data={[...(s.h2?.results || [])]
        .sort((a, b) => b.beta - a.beta)
        .map((r) => ({ name: r.name, value: r.beta, p: r.pValue, strong: r.isSignificant }))}
      tip={(p) => (
        <>
          {p.name}: β <b>{fmt(p.value, 3)}</b>
          <br />
          {pval(p.p)} · {p.strong ? "anlamlı" : "anlamsız"}
        </>
      )}
    />
  ),
  h3: (s, tall) => {
    const g = s.h3?.groups;
    if (!g) return null;
    return (
      <Columns
        tall={tall}
        valueKey="v"
        labelKey="label"
        domain={[0, 4]}
        highlight={() => true}
        data={[
          { label: `Düşük risk (n=${g.lowRisk.n})`, v: g.lowRisk.mean },
          { label: `Yüksek risk (n=${g.highRisk.n})`, v: g.highRisk.mean },
        ]}
      />
    );
  },
  h4: (s) => {
    const h = s.h4;
    if (!h?.paths) return null;
    const g = h.significance || {};
    return (
      <PathDiagram
        ariaLabel="Aracılık modeli yol diyagramı"
        nodes={{ x: "Dijital obezite", m: "Uyku kalitesi (kötü)", y: "Akademik erteleme" }}
        paths={{
          a: { label: `a = ${fmt(h.paths.a, 3)}`, sub: pval(g.pathA?.pValue), strong: true },
          b: { label: `b = ${fmt(h.paths.b, 3)}`, sub: pval(g.pathB?.pValue), strong: true },
          c: { label: `c′ = ${fmt(h.paths.cPrime, 3)}`, strong: true },
        }}
        footnote={{ label: `dolaylı a×b = ${fmt(h.effects?.indirect, 3)}`, sub: pval(g.indirectEffect?.pValue) }}
      />
    );
  },
  h5: (s, tall) => (
    <Columns
      tall={tall}
      data={s.h5.bins.map((b) => ({ ...b, name: `${b.label} sa` }))}
      valueKey="ae"
      labelKey="name"
      domain={[1, 4]}
      highlight={(d) => ["6–8", "8–10", "10+"].includes(d.label)}
      tip={(p) => (
        <>
          {p.label} saat · n = {p.n}
          <br />
          Erteleme <b>{fmt(p.ae)}</b>
        </>
      )}
    />
  ),
  h6: (s, tall) => (
    <Columns
      tall={tall}
      data={[
        { name: `Düşük FoMO (n=${s.h6.low.n})`, r: s.h6.low.r },
        { name: `Yüksek FoMO (n=${s.h6.high.n})`, r: s.h6.high.r },
      ]}
      valueKey="r"
      labelKey="name"
      domain={[0, 0.6]}
      highlight={(d, i) => i === 0}
    />
  ),
};

/** Bir hipotezin grafiği. Kayıtta yoksa hiçbir şey çizmez. */
export function HypothesisChart({ id, study, tall = false }) {
  const render = REGISTRY[id];
  return render && study ? render(study, tall) : null;
}
