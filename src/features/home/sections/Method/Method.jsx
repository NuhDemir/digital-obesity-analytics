import React, { useRef } from "react";
import { Bridge, KeyValue, Plate, SectionHead, SplitText } from "@/shared/ui";
import { useScrollProgress } from "@/shared/hooks";
import { clamp01 } from "@/shared/lib/motion";
import { fmt, pad } from "@/shared/lib/format";
import "./method.css";

const STEPS = [
  {
    t: "Anket",
    d: "Google Forms'ta bir form hazırladık ve ekip olarak çevremizdeki üniversite öğrencilerine ulaştırdık. Katılım gönüllüydü.",
    f: [
      ["Dijital obezite ölçeği", "33 madde"],
      ["Akademik erteleme ölçeği", "19 madde"],
      ["Uyku", "5 soru"],
      ["Ekran süresi", "telefon ayarından"],
    ],
  },
  {
    t: "Temizlik",
    d: "Metin cevapları sayıya çevirdik, ters sorulan maddeleri düzelttik, kimlik bilgilerini ayıkladık.",
    f: [
      ["“Katılıyorum” gibi cevaplar", "1–5"],
      ["Ters kodlanan madde", "6 − cevap"],
      ["Dikkat sorusu", "“4”ü işaretle"],
      ["Ad, e-posta, yanıt saati", "sunucuda silinir"],
    ],
  },
  {
    t: "Analiz",
    d: "Altı hipotezi kendi yazdığımız JavaScript koduyla sınadık, sonuçları JASP istatistik programıyla karşılaştırdık.",
    f: [
      ["Korelasyon", "H1, H6"],
      ["Çoklu regresyon", "H2"],
      ["Grup karşılaştırması", "H3, H5"],
      ["Aracılık", "H4"],
    ],
  },
];

/** Yöntem: kim, ne, nasıl. Zaman çizgisi kaydırdıkça çizilir. */
export function Method({ s }) {
  const list = useRef(null);
  const rail = useRef(null);
  useScrollProgress(list, (p, still) => {
    const k = still ? 1 : clamp01((p - 0.15) / 0.55);
    rail.current?.style.setProperty("--p", k);
    list.current?.querySelectorAll(".mstep").forEach((el, i, all) => {
      el.classList.toggle("is-in", still || k >= i / all.length + 0.02);
    });
  });

  const { sample } = s;
  const sampleRows = [
    ["Katılımcı", `${s.n} öğrenci`],
    ["Kadın / erkek", `${sample.female} / ${sample.male}`],
    ["Yaş ortalaması", fmt(sample.age, 1)],
    ["Sınıf (1–4)", sample.classes.map((c) => c.n).join(" · ")],
  ];

  return (
    <section className="sec" id="yontem" aria-labelledby="yontem-title">
      <div className="wrap">
        <SectionHead id="yontem" />
        <div className="grid">
          <div className="c-5">
            <div className="method__aside">
              <h2 id="yontem-title" className="title">
                <SplitText text="Her yanıt" /> <SplitText as="em" text="aynı yoldan geçti." start={2} />
              </h2>
              <div className="reveal">
                <p className="mono muted method__label">Örneklem</p>
                <KeyValue rows={sampleRows} />
              </div>
              <Plate
                className="reveal-mask"
                src="/assets/web/process.webp"
                width={952}
                height={526}
                alt="Anket formundan analiz ekranına, oradan sonuç panosuna giden kilden bir akış"
                tag="Şekil 3"
                caption="Anket → analiz → sonuç"
              />
            </div>
          </div>
          <div className="c-6 s-7">
            <div className="method__steps" ref={list}>
              <span className="method__rail" aria-hidden="true">
                <i ref={rail} />
              </span>
              <ol role="list">
                {STEPS.map((st, i) => (
                  <li className="mstep" key={st.t}>
                    <span className="mstep__dot" aria-hidden="true">
                      {pad(i + 1)}
                    </span>
                    <h3>{st.t}</h3>
                    <p className="muted">{st.d}</p>
                    <KeyValue rows={st.f} />
                  </li>
                ))}
              </ol>
            </div>
            <Bridge>Peki veri, başta kurduğumuz altı hipotez için ne söyledi?</Bridge>
          </div>
        </div>
      </div>
    </section>
  );
}
