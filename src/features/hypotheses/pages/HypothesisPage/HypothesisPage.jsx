import React, { useEffect } from "react";
import { Navigate, useParams, Link } from "react-router-dom";
import { useStudy } from "@/features/study";
import { useReveal } from "@/shared/hooks";
import { Badge, Counter, DataState, KeyValue, Kicker, Plate, SplitText, TextLink } from "@/shared/ui";
import { HYPOTHESES, findHypothesis, resolve } from "../../config/hypotheses";
import { HypothesisChart } from "../../charts/registry";
import "./hypothesis-page.css";

function Pager({ current }) {
  const i = HYPOTHESES.indexOf(current);
  const prev = HYPOTHESES[(i + HYPOTHESES.length - 1) % HYPOTHESES.length];
  const next = HYPOTHESES[(i + 1) % HYPOTHESES.length];
  return (
    <nav className="hpager" aria-label="Diğer hipotezler">
      <Link to={`/hipotez/${prev.id}`} viewTransition>
        <span className="mono muted">← Önceki · {prev.code}</span>
        <span className="hpager__t">{prev.question}</span>
      </Link>
      <Link to={`/hipotez/${next.id}`} viewTransition>
        <span className="mono muted">Sonraki · {next.code} →</span>
        <span className="hpager__t">{next.question}</span>
      </Link>
    </nav>
  );
}

export default function HypothesisPage() {
  const { id } = useParams();
  const h = findHypothesis(id);
  const { study: s, isLoading, error, retry } = useStudy();
  useReveal([id, !!s]);

  useEffect(() => {
    if (h) document.title = `${h.code}: ${h.question} — Dijital Obezite`;
  }, [h]);

  if (!h) return <Navigate to="/#bulgular" replace />;
  const badge = s && h.badge(s);
  const metric = s && h.metric(s);

  return (
    <article key={h.id}>
      <header className="hhero">
        <div className="wrap">
          <div className="hhero__top">
            <TextLink to="/#bulgular" arrow="left">
              Bütün bulgular
            </TextLink>
            <span className="mono muted">
              {h.code} · {h.method} · {HYPOTHESES.indexOf(h) + 1} / {HYPOTHESES.length}
            </span>
          </div>
          <div className="hhero__grid">
            <h1 className="hhero__title">
              <SplitText text={h.question} />
            </h1>
            <div className="hhero__aside reveal">
              {badge && <Badge kind={badge.kind}>{badge.label}</Badge>}
              {s && <p className="lede">{resolve(h.summary, s)}</p>}
            </div>
          </div>
        </div>
      </header>

      <DataState isLoading={isLoading} error={error} retry={retry}>
        {s && (
          <>
            <section className="sec sec--tight theme-forest" aria-labelledby="karsilastir">
              <div className="wrap">
                <div className="grid hcompare__head">
                  <div className="c-7">
                    <Kicker n={1}>Beklenti ve veri</Kicker>
                    <h2 id="karsilastir" className="title title--md" style={{ marginTop: "var(--space-s)" }}>
                      Veri {h.matched ? <em>beklentimizi doğruladı.</em> : <em>başka bir şey söyledi.</em>}
                    </h2>
                  </div>
                  <div className="c-5 self-end reveal">
                    <Counter value={metric.value} decimals={metric.decimals} prefix={metric.prefix} suffix={metric.suffix} className="num hcompare__num" />
                    <p className="small muted">{metric.label}</p>
                  </div>
                </div>
                <div className="hcompare">
                  <Plate src={h.img} alt={h.expect} tag="Beklentimiz" figNo="A" caption={h.expect} className="reveal-mask" />
                  <figure className="hcompare__chart reveal-mask">
                    <div className="hcompare__card">
                      <span className="plate__tag">Verinin cevabı</span>
                      <HypothesisChart id={h.id} study={s} tall />
                    </div>
                    <figcaption className="figcap">
                      <span>Şekil B</span>
                      <span>{resolve(h.answer, s)}</span>
                    </figcaption>
                  </figure>
                </div>
              </div>
            </section>

            <section className="sec sec--tight">
              <div className="wrap grid">
                <div className="c-7 stack-m">
                  <div className="stack-s">
                    <Kicker n={2}>Neden sorduk</Kicker>
                    <p className="prose reveal">{h.why}</p>
                  </div>
                  <div className="stack-s">
                    <Kicker n={3}>Nasıl ölçtük</Kicker>
                    <p className="prose reveal">{h.methodText}</p>
                  </div>
                </div>
                <div className="c-4 s-9 reveal">
                  <p className="mono muted" style={{ marginBottom: ".6rem" }}>Sayılar</p>
                  <KeyValue rows={h.facts(s)} />
                </div>
              </div>
            </section>

            <section className="sec sec--tight theme-paper">
              <div className="wrap grid">
                <div className="c-7 stack-s">
                  <Kicker n={4}>Ne anlama geliyor</Kicker>
                  <p className="lede reveal" style={{ maxWidth: "54ch" }}>
                    {resolve(h.meaning, s)}
                  </p>
                </div>
                <aside className="c-4 s-9 hlimit reveal">
                  <p className="mono muted">Sınırlılık</p>
                  <p>{resolve(h.limits, s)}</p>
                </aside>
              </div>
            </section>
          </>
        )}
      </DataState>

      <section className="sec sec--tight">
        <div className="wrap">
          <Pager current={h} />
        </div>
      </section>
    </article>
  );
}
