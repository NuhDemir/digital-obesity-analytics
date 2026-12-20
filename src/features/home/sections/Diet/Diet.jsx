import React from "react";
import { ITEM_TEXT } from "@/features/study";
import { Icon, Plate, SectionHead, SplitText } from "@/shared/ui";
import { fmt, pad, pct } from "@/shared/lib/format";
import "./diet.css";

function buildPractices(s) {
  const dep = (s.h2?.results || []).find((r) => r.subDimension === "sub_dependency");
  return [
    {
      t: "Tüketim hijyeni",
      d: "Takip edilen hesapları, bültenleri ve uygulamaları düzenli olarak budamak. Akışın getirdiğini tüketmek yerine aranan içeriği bilinçli seçmek.",
      link: `Bağımlılık alt boyutu ertelemeyle en güçlü bağlantılı parça (β = ${fmt(dep?.beta)}). Kaynakları azaltmak bu boyutu hedef alıyor.`,
    },
    {
      t: "Sürtünme tasarımı",
      d: "Çok kullanılan uygulamaları ana ekrandan kaldırmak, bildirimleri gerçek insanlardan gelen acil mesajlarla sınırlamak, belirli saatlerde ekranı gri tonlamaya almak.",
      link: `“${ITEM_TEXT.do_12}” maddesinin ortalaması ${fmt(s.itemMean("do_12"))}. Sürtünme bu refleksi yavaşlatmaya yönelik.`,
    },
    {
      t: "Sindirim ve üretim dengesi",
      d: "Uzun bir içerikten sonra not almak, özetlemek ya da üzerine düşünmek. Pasif tüketim süresini yazma, kodlama, müzik ya da spor gibi üretim lehine dengelemek.",
      link: "Anketimiz bu dengeyi doğrudan ölçmedi.",
    },
    {
      t: "Analog tamponlar",
      d: "Günün ilk ve son saatini ekransız geçirmek, basılı kitap okumak, yürüyüş gibi düşük uyaranlı etkinliklerle zihne boşluk bırakmak.",
      link: `Katılımcıların ${pct(s.sleep.under7)}'ü 7 saatten az uyuyor. Günün son saati bu grubun uykusuna doğrudan dokunuyor.`,
    },
  ];
}

export function Diet({ s }) {
  return (
    <section className="sec theme-paper" id="diyet" aria-labelledby="diyet-title">
      <div className="wrap">
        <SectionHead id="diyet" />
        <div className="grid">
          <div className="c-5 diet__aside">
            <h2 id="diyet-title" className="title">
              <SplitText text="Detoks yerine" /> <SplitText as="em" text="dijital diyet." start={2} />
            </h2>
            <p className="lede reveal">
              Ekranı tamamen kapatmak birkaç gün sürüyor. Öne çıkan yaklaşım, tüketilen bilginin miktarını ve hızını
              kalıcı olarak ayarlamak.
            </p>
            <Plate
              className="reveal-mask"
              src="/assets/web/model.webp"
              width={768}
              height={566}
              alt="Büyüteç, grafikler ve bir terazinin yer aldığı kilden araştırma masası"
              tag="Şekil 4"
              caption="Ölç, tart, dengele"
            />
          </div>
          <div className="c-7">
            <div className="diet">
              {buildPractices(s).map((it, i) => (
                <details key={it.t} className="reveal" style={{ "--i": i }} open={i === 0}>
                  <summary>
                    <span className="diet__n">{pad(i + 1)}</span>
                    <h3>{it.t}</h3>
                    <span className="diet__plus">
                      <Icon name="plus" />
                    </span>
                  </summary>
                  <div className="diet__body">
                    <p>{it.d}</p>
                    <p className="diet__link">
                      <span className="mono muted">Verimizle bağlantısı</span>
                      {it.link}
                    </p>
                  </div>
                </details>
              ))}
            </div>
            <p className="small muted diet__note">
              Bu bölüm kişisel tavsiye değildir. Uyku ya da dikkat sorunları uzun sürüyorsa bir uzmana danışmak gerekir.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
