import React from "react";
import { HYPOTHESES } from "@/features/hypotheses";
import { SectionHead, SplitText } from "@/shared/ui";
import { useStageScroll } from "./useStageScroll";
import { FindingsStage } from "./FindingsStage";
import { HypothesisStep } from "./HypothesisStep";
import "./findings.css";

/** İmza anı 2: her hipotez için önce beklentimiz, sonra verinin cevabı. */
export function Findings({ s }) {
  const { active, phase, register, choose } = useStageScroll(HYPOTHESES.length);
  const matched = HYPOTHESES.filter((h) => h.matched).length;

  return (
    <section className="sec theme-forest" id="bulgular" aria-labelledby="bulgular-title">
      <div className="wrap">
        <SectionHead id="bulgular" meta={`${matched} tuttu · ${HYPOTHESES.length - matched} tutmadı`} />
        <div className="grid findings__head">
          <h2 id="bulgular-title" className="title c-8">
            <SplitText text="Önce ne beklediğimizi çizdik." /> <SplitText as="em" text="Sonra veriye sorduk." start={4} />
          </h2>
          <p className="c-4 lede self-end reveal">
            Araştırmanın başında her hipotez için bir görsel hazırladık. Kaydırdıkça görsel, verinin çizdiği grafiğe
            dönüşüyor. Tutmayan beklentileri de aynı açıklıkla gösteriyoruz.
          </p>
        </div>

        <div className="findings">
          <div className="findings__stage">
            <FindingsStage items={HYPOTHESES} active={active} phase={phase} onChoose={choose} study={s} />
          </div>
          <div>
            {HYPOTHESES.map((h, i) => (
              <HypothesisStep key={h.id} ref={register(i)} h={h} s={s} isActive={i === active} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
