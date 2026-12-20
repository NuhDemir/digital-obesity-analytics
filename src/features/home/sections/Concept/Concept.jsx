import React from "react";
import { Bridge, Icon, SectionHead, SplitText } from "@/shared/ui";
import "./concept.css";

const EFFECTS = [
  ["Bilişsel", "brain", "Dikkat süresi kısalıyor, derin okuma zorlaşıyor, karar yorgunluğu artıyor."],
  ["Psikolojik", "heart", "Sürekli uyarılmaya bağlı zihinsel yorgunluk, bilgi kaygısı, sessizliğe tahammülsüzlük."],
  ["Fiziksel", "moon", "Gece ekranına bağlı uyku bozulması, göz yorgunluğu, boyun ve sırt ağrısı."],
  ["Sosyal", "people", "Yüz yüze konuşmada telefona bakmak; üreten rolden pasif tüketici rolüne kayış."],
];

const COMPARE = [
  ["Ekran bağımlılığı", "Süreye ve telefondan kopamamaya bakar.", "Ne kadar?"],
  ["Dijital obezite", "Tüketilen içeriğin yoğunluğuna ve zihnin onu sindirip sindiremediğine bakar.", "Nasıl ve ne kadar yoğun?"],
];

export function Concept() {
  return (
    <section className="sec theme-forest" id="kavram" aria-labelledby="kavram-title">
      <div className="wrap">
        <SectionHead id="kavram" />
        <div className="grid">
          <h2 id="kavram-title" className="title c-7">
            <SplitText text="Sindirilebilenden" /> <SplitText as="em" text="fazlasını tüketmek." start={1} />
          </h2>
          <div className="c-4 s-9 prose self-end reveal">
            <p>
              Literatürde <em>infobesity</em> ya da bilgi obezitesi olarak geçer. Fiziksel obezitede harcanandan fazla
              kalori alınır. Burada zihnin işleyebileceğinden fazla içerik.
            </p>
          </div>
        </div>

        <div className="concept__compare">
          {COMPARE.map(([t, d, q], i) => (
            <div key={t} className="reveal" style={{ "--i": i }}>
              <p className="mono muted">{t}</p>
              <p className="concept__d">{d}</p>
              <p className="concept__q">
                Sorduğu soru: <em>{q}</em>
              </p>
            </div>
          ))}
        </div>

        <p className="mono muted concept__label">Etkilediği dört alan</p>
        <ul className="concept__effects" role="list">
          {EFFECTS.map(([t, ico, d], i) => (
            <li key={t} className="reveal" style={{ "--i": i }}>
              <Icon name={ico} className="concept__icon" />
              <h3>{t}</h3>
              <p>{d}</p>
            </li>
          ))}
        </ul>

        <Bridge>Süre mi daha önemli, kullanım biçimi mi? Önce sürenin kendisine bakalım.</Bridge>
      </div>
    </section>
  );
}
