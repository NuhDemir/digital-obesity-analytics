import React, { forwardRef } from "react";
import { resolve } from "@/features/hypotheses";
import { HypothesisChart } from "@/features/hypotheses/charts";
import { Badge, Counter, Plate, TextLink } from "@/shared/ui";

/**
 * Tek hipotezin anlatısı: soru → beklenti → sonuç → sayı → ayrıntı bağlantısı.
 * Dar ekranda sabit sahne yerine kendi görselini ve grafiğini içinde gösterir.
 */
export const HypothesisStep = forwardRef(function HypothesisStep({ h, s, isActive }, ref) {
  const m = h.metric(s);
  const b = h.badge(s);
  return (
    <article ref={ref} className={`hstep ${isActive ? "is-active" : ""}`} aria-labelledby={`${h.id}-q`}>
      <p className="hstep__code">
        <b>{h.code}</b>
        <span>{h.method}</span>
      </p>
      <h3 id={`${h.id}-q`}>{h.question}</h3>
      <dl className="hstep__ledger">
        <div>
          <dt>Beklentimiz</dt>
          <dd>{h.expect.replace(/^Beklentimiz: /, "")}</dd>
        </div>
        <div>
          <dt>Verinin cevabı</dt>
          <dd>
            <Badge kind={b.kind}>{b.label}</Badge>
          </dd>
        </div>
      </dl>
      <p className="hstep__summary">{resolve(h.summary, s)}</p>
      <div className="hstep__inline">
        <Plate src={h.img} alt={h.expect} tag="Beklentimiz" />
        <div className="hstep__chart">
          <HypothesisChart id={h.id} study={s} />
        </div>
      </div>
      <div className="hstep__metric">
        <Counter value={m.value} decimals={m.decimals} prefix={m.prefix} suffix={m.suffix} />
        <span className="small muted">{m.label}</span>
      </div>
      <p>
        <TextLink to={`/hipotez/${h.id}`}>Yöntem, sayılar ve sınırlılıklar</TextLink>
      </p>
    </article>
  );
});
