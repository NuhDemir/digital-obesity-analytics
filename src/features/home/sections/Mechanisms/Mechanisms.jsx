import React from "react";
import { ITEM_TEXT } from "@/features/study";
import { Bridge, Icon, Plate, SectionHead, SplitText } from "@/shared/ui";
import { fmt, pad } from "@/shared/lib/format";
import "./mechanisms.css";

const MECHANISMS = [
  {
    t: "Dikkat ekonomisi",
    icon: "loop",
    d: "Sonsuz kaydırma, otomatik oynatma, ne zaman geleceği belli olmayan ödüller. Bir içerik bitmeden yenisi başlıyor.",
    item: "do_12",
  },
  {
    t: "FOMO",
    icon: "bell",
    d: "Gündemden ya da arkadaş çevresinden geri kalma kaygısı. Akış yenilendikçe gereksiz bilgi de geliyor.",
    item: "do_11",
  },
  {
    t: "Çoklu ekran",
    icon: "screens",
    d: "Dizi izlerken telefona bakmak, podcast dinlerken e-posta taramak. Maruz kalınan bilgi artıyor, işlenen azalıyor.",
  },
  {
    t: "Dijital istifçilik",
    icon: "box",
    d: "“Sonra okurum” listeleri, yüzlerce açık sekme, kaydedilip açılmayan gönderiler. Tüketilemeyen içerik zihinsel yük olarak birikiyor.",
  },
];

export function Mechanisms({ s }) {
  return (
    <section className="sec theme-paper" id="neden" aria-labelledby="neden-title">
      <div className="wrap">
        <SectionHead id="neden" />
        <div className="grid mech__head">
          <div className="c-7 stack-s">
            <h2 id="neden-title" className="title">
              <SplitText text="İrade kadar" /> <SplitText as="em" text="tasarım meselesi." start={2} />
            </h2>
            <p className="lede reveal">
              Dört mekanizma öne çıkıyor. İkisini anketimizde doğrudan sorduk; öğrencilerin verdiği ortalama puan kartın
              altında.
            </p>
          </div>
          <div className="c-5 reveal-mask">
            <Plate
              src="/assets/web/research.webp"
              width={662}
              height={442}
              alt="Kitap yığınının üstünde büyüteçle inceleme yapan kilden bir figür"
              tag="Şekil 2"
              caption="Kaynakların büyüteç altında taranması"
            />
          </div>
        </div>
        <ol className="mech" role="list">
          {MECHANISMS.map((m, i) => (
            <li key={m.t} className="reveal" style={{ "--i": i % 2 }}>
              <div className="mech__top">
                <Icon name={m.icon} className="mech__icon" />
                <span className="mono muted">{pad(i + 1)}</span>
              </div>
              <h3>{m.t}</h3>
              <p className="muted">{m.d}</p>
              {m.item ? (
                <div className="mech__data">
                  <p>
                    <span className="mono muted">Anketteki karşılığı · {m.item}</span>
                    “{ITEM_TEXT[m.item]}”
                  </p>
                  <span className="num">{fmt(s.itemMean(m.item))}</span>
                </div>
              ) : (
                <p className="mech__data mech__data--none mono muted">Anketimiz bunu doğrudan ölçmedi.</p>
              )}
            </li>
          ))}
        </ol>
        <Bridge>Bunları nasıl ölçtük, verimiz ne kadar güvenilir?</Bridge>
      </div>
    </section>
  );
}
