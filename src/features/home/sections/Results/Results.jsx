import React from "react";
import { HYPOTHESES, resolve } from "@/features/hypotheses";
import { Badge, Bridge, SectionHead, TextLink } from "@/shared/ui";
import { fmt } from "@/shared/lib/format";
import "./results.css";

/** Altı cevap tek tabloda: soru, beklenti, sonuç, kanıt. */
export function Results({ s }) {
  return (
    <section className="sec theme-paper" id="sonuc" aria-labelledby="sonuc-title">
      <div className="wrap">
        <SectionHead id="sonuc" />
        <div className="grid results__head">
          <h2 id="sonuc-title" className="title c-7">
            Altı soru, <em>altı cevap.</em>
          </h2>
          <p className="c-4 s-9 muted self-end reveal">
            Ana bulgu güçlü: dijital obezite ile ertelemenin bağı r = {fmt(s.h1.r)}. Yan sorularda ise veri bizi {HYPOTHESES.filter((h) => !h.matched).length} kez düzeltti.
          </p>
        </div>
        <div className="results__scroll reveal">
          <table className="results">
            <caption className="sr-only">Hipotez sonuçlarının özeti</caption>
            <thead>
              <tr>
                <th scope="col">Kod</th>
                <th scope="col">Soru</th>
                <th scope="col">Sonuç</th>
                <th scope="col">Kanıt</th>
                <th scope="col">
                  <span className="sr-only">Ayrıntı</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {HYPOTHESES.map((h) => {
                const b = h.badge(s);
                return (
                  <tr key={h.id}>
                    <td className="results__code">{h.code}</td>
                    <td className="results__q">
                      {h.question}
                      <span>{h.method}</span>
                    </td>
                    <td>
                      <Badge kind={b.kind}>{b.label}</Badge>
                    </td>
                    <td className="results__ev">{resolve(h.answer, s)}</td>
                    <td className="results__go">
                      <TextLink to={`/hipotez/${h.id}`} aria-label={`${h.code} ayrıntıları`}>
                        Aç
                      </TextLink>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <Bridge>Bu sonuçlar, dijital obezite hakkında sık duyulan inanışlarla ne kadar örtüşüyor?</Bridge>
      </div>
    </section>
  );
}
