import React, { useEffect, useRef } from "react";
import { Button, Counter, Plate, SplitText } from "@/shared/ui";
import { prefersReducedMotion } from "@/shared/lib/motion";
import { HYPOTHESES } from "@/features/hypotheses";
import "./hero.css";

/** Görsel, kaydırırken çerçevesinin içinde yavaşça aşağı kayar (derinlik hissi). */
function useParallax(ref, factor = 0.1) {
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, 1000);
        if (ref.current) ref.current.style.transform = `translate3d(0, ${y * factor}px, 0)`;
      });
    };
    window.addEventListener("scroll", on, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", on);
    };
  }, [ref, factor]);
}

const OUTLINE = [
  ["Soru", "Telefonda tüketilen içeriğin yoğunluğu, ders çalışmayı ertelemeyle bağlantılı mı?"],
  ["Veri", "Üniversite öğrencilerinden 52 maddelik anket ve telefonun ölçtüğü günlük ekran süresi."],
  [
    "Cevap",
    `Bağ güçlü. Ama ${HYPOTHESES.length} hipotezin ${HYPOTHESES.filter((h) => !h.matched).length} tanesinde veri beklentimizden farklı konuştu.`,
  ],
];

export function Hero({ s }) {
  const parallax = useRef(null);
  useParallax(parallax);

  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="wrap">
        <div className="hero__meta">
          <span>Araştırma Yöntemleri · Anket çalışması</span>
          <span className="hero__live">
            <i aria-hidden="true" />
            {s ? `n = ${s.n} · canlı veri` : "veri yükleniyor"}
          </span>
        </div>

        <h1 id="hero-title" className="hero__title">
          <SplitText text="Telefon bırakıldı." />
          <br />
          <SplitText as="em" text="Akış bırakmadı." start={2} />
        </h1>

        <div className="hero__grid">
          <div className="hero__copy">
            <p className="lede reveal">
              <strong>Dijital obezite</strong>, zihnin sindirebileceğinden fazla içerik tüketmenin adı. Bu sayfa,
              üniversite öğrencileriyle yaptığımız anketin baştan sona hikâyesi: ne sorduk, nasıl ölçtük, veri ne dedi.
            </p>
            <ol className="hero__outline reveal" style={{ "--i": 1 }} role="list">
              {OUTLINE.map(([k, v], i) => (
                <li key={k}>
                  <span>0{i + 1}</span>
                  <b>{k}</b>
                  <p>{v}</p>
                </li>
              ))}
            </ol>
            <div className="row-actions reveal" style={{ "--i": 2 }}>
              <Button href="#acilis" size="lg" arrow="down">
                Baştan oku
              </Button>
              <Button href="#sonuc" size="lg" variant="line">
                Sonuç tablosu
              </Button>
            </div>
          </div>

          <div className="hero__art reveal-mask">
            <Plate tag="Şekil 1" caption="Kablolara dolanmış kullanıcı, kilden model" figNo={null}>
              <div className="hero__parallax" ref={parallax}>
                <img
                  src="/assets/web/hero.webp"
                  width="884"
                  height="988"
                  alt="Telefon ekranının içinde oturan, kablolara dolanmış kilden bir figür"
                  fetchpriority="high"
                  decoding="async"
                />
              </div>
            </Plate>
          </div>
        </div>

        <dl className="hero__kpis" aria-label="Özet sayılar">
          <div className="reveal">
            <dt>Anketi tamamlayan öğrenci</dt>
            <dd>
              <Counter value={s?.n} />
            </dd>
          </div>
          <div className="reveal" style={{ "--i": 1 }}>
            <dt>Günlük ortalama ekran süresi</dt>
            <dd>
              <Counter value={s?.screen.mean} decimals={1} suffix=" sa" />
            </dd>
          </div>
          <div className="reveal" style={{ "--i": 2 }}>
            <dt>Günde 6 saatten fazla ekranda</dt>
            <dd>
              <Counter value={s ? s.screen.over6 * 100 : null} prefix="%" />
            </dd>
          </div>
          <div className="reveal" style={{ "--i": 3 }}>
            <dt>Dijital obezite ↔ erteleme</dt>
            <dd>
              <Counter value={s?.h1.r} decimals={2} prefix="r " />
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
