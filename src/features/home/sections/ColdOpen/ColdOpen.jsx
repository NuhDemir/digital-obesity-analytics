import React from "react";
import { Bridge, SectionHead } from "@/shared/ui";
import { fmt } from "@/shared/lib/format";
import { LikertRuler } from "./LikertRuler";
import "./cold-open.css";

/** Soğuk açılış: gerçek bir anket maddesi ve gerçek ortalaması. */
export function ColdOpen({ s }) {
  const [top, second] = s.doItems;
  const ae = s.aeItems[0];
  return (
    <section className="sec theme-paper" id="acilis" aria-labelledby="acilis-title">
      <div className="wrap">
        <SectionHead id="acilis" />
        <div className="grid">
          <div className="c-4 stack-s">
            <p className="lede reveal">
              Anketin {top.code.replace("do_", "")}. maddesi tek bir cümleydi. Dijital obezite ölçeğindeki 33 madde
              arasında en çok “katılıyorum” alan cümle de buydu.
            </p>
            <p className="small muted reveal">
              Öğrenciler her maddeye 1 ile 5 arasında puan verdi. 3 “kararsızım” demek. Ortalamanın 3'ün üzerinde
              olması, çoğunluğun cümleye katıldığını gösterir.
            </p>
          </div>
          <div className="c-8">
            <figure className="cold__card reveal">
              <figcaption className="mono muted">Madde {top.code} · {s.n} yanıt</figcaption>
              <h2 id="acilis-title" className="cold__quote">
                “{top.text}”
              </h2>
              <LikertRuler value={top.mean} />
            </figure>
            <div className="cold__facts">
              <div className="reveal">
                <span className="num">{fmt(second.mean)}</span>
                <p>İkinci sırada: “{second.text}”</p>
              </div>
              <div className="reveal" style={{ "--i": 1 }}>
                <span className="num">{fmt(ae.mean)}</span>
                <p>Erteleme ölçeğinin zirvesi: “{ae.text}”</p>
              </div>
              <div className="reveal" style={{ "--i": 2 }}>
                <span className="num">{fmt(s.doMean)}</span>
                <p>Dijital obezite ölçeğinin genel ortalaması; tam ortanın biraz üstü.</p>
              </div>
            </div>
            <Bridge>Telefonunu kaybetmekten korkan öğrenci, ders çalışmayı da daha mı çok erteliyor?</Bridge>
          </div>
        </div>
      </div>
    </section>
  );
}
