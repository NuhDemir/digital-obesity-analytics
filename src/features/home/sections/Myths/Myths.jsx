import React from "react";
import { Bridge, SectionHead, SplitText } from "@/shared/ui";
import { fmt, pad } from "@/shared/lib/format";
import "./myths.css";

/** İnanışlar study'den türetilir; rakamlar canlı veriyle güncellenir. */
function buildMyths(s) {
  const high = s.levels["Yüksek"] || 0;
  const mid = s.levels["Orta"] || 0;
  const g = s.h3?.groups;
  return [
    {
      claim: "Sorun telefonda geçen süre.",
      fact: `Süre tek başına zayıf bir gösterge. Ekran süresi ile erteleme arasındaki korelasyon ${fmt(s.rScreenAE)}; telefonun nasıl kullanıldığını ölçen dijital obezite puanında ${fmt(s.h1.r)}.`,
      source: "Kullanım biçimi süreden yaklaşık iki kat güçlü bağlantılı.",
    },
    {
      claim: "Telefonu çok kullananın notları düşer.",
      fact: `Verimizde öyle çıkmadı. İki grubun not ortalamaları ${fmt(g?.lowRisk?.mean)} ve ${fmt(g?.highRisk?.mean)}; fark anlamsız.`,
      source: "H3 · grup karşılaştırması",
    },
    {
      claim: "Gençlerin hepsi telefona bağımlı.",
      fact: `${s.n} öğrenciden ${high === 0 ? "hiçbiri" : `${high}'i`} “yüksek” düzeye çıkmadı; ${mid}'i orta düzeyde. Ortalama puan 5 üzerinden ${fmt(s.doMean)}.`,
      source: "Uç değil, orta düzeyde yaygın bir alışkanlık.",
    },
    {
      claim: "Çözüm telefonu tamamen bırakmak.",
      fact: "Kısa ve katı dijital detoks uygulamaları sürdürülemiyor; ardından telafi amaçlı aşırı tüketim gelebiliyor.",
      source: "Literatür notlarımızdan; kendi verimizle sınamadık.",
    },
  ];
}

export function Myths({ s }) {
  return (
    <section className="sec" id="mitler" aria-labelledby="mitler-title">
      <div className="wrap">
        <SectionHead id="mitler" />
        <h2 id="mitler-title" className="title myths__title">
          <SplitText text="Dört inanış," /> <SplitText as="em" text="verimizle yan yana." start={2} />
        </h2>
        <ol className="myths" role="list">
          {buildMyths(s).map((m, i) => (
            <li className="myth reveal" key={m.claim} style={{ "--i": i % 2 }}>
              <p className="mono muted">İnanış {pad(i + 1)}</p>
              <h3 className="myth__claim">
                <span className="sr-only">Yanlış inanış: </span>
                {m.claim}
              </h3>
              <p className="myth__fact">{m.fact}</p>
              <p className="small muted">{m.source}</p>
            </li>
          ))}
        </ol>
        <Bridge>Telefonu bırakmak çözüm değilse, ne işe yarıyor?</Bridge>
      </div>
    </section>
  );
}
