import React from "react";
import { EXPORT_URL } from "@/features/study";
import { Button, SectionHead, SplitText } from "@/shared/ui";
import "./closing.css";

const GITHUB = "https://github.com/NuhDemir/digital-obesity-analytics";

const CREDITS = [
  ["Ne yaptık", "Ders kapsamında bir anket tasarladık, çevremizdeki üniversite öğrencilerine ulaştırdık ve altı hipotezi sınadık."],
  ["Veri", "Google Forms yanıtları sunucuda okunur ve anonimleştirilir. Sayfadaki her rakam bu veriden hesaplanır."],
  ["Araçlar", "İstatistikler JavaScript ile hesaplandı, JASP çıktısıyla karşılaştırıldı. Arayüz React ile yazıldı."],
  ["Sınırlar", "Örneklem rastgele seçilmedi, veri tek seferde ve öz bildirimle toplandı. Bulgular birliktelik gösterir, neden-sonuç değil."],
];

export function Closing() {
  return (
    <section className="sec" id="son" aria-labelledby="son-title">
      <div className="wrap">
        <SectionHead id="son" meta="Son" />
        <h2 id="son-title" className="closing__q">
          <SplitText text="Dün tükettiğiniz içeriğin" /> <SplitText as="em" text="ne kadarını bugün hatırlıyorsunuz?" start={3} />
        </h2>
        <div className="grid closing__body">
          <p className="lede c-6 reveal">
            Amaç teknolojiyi bırakmak sayılmıyor. Tüketilen bilginin miktarını, hızını ve kalitesini zihnin sınırlarına
            göre yeniden ayarlamak amaçlanıyor.
          </p>
          <div className="c-5 s-8 row-actions self-end reveal">
            <Button href={EXPORT_URL} download size="lg" arrow="down">
              Anonim veriyi indir
            </Button>
            <Button href={GITHUB} target="_blank" rel="noreferrer" size="lg" variant="line" arrow="out">
              Kaynak kod
            </Button>
          </div>
        </div>
        <dl className="closing__credits">
          {CREDITS.map(([k, v], i) => (
            <div key={k} className="reveal" style={{ "--i": i }}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
