import React from "react";
import { CHAPTERS } from "@/shared/config/chapters";
import { pad } from "@/shared/lib/format";
import { Arrow, SectionHead } from "@/shared/ui";
import "./contents.css";

/** İçindekiler: okura yolculuğun haritasını baştan verir. */
export function Contents() {
  const rest = CHAPTERS.filter((c) => c.id !== "icindekiler");
  return (
    <section className="sec sec--tight" id="icindekiler" aria-labelledby="icindekiler-title">
      <div className="wrap">
        <SectionHead id="icindekiler" meta="Okuma süresi ≈ 9 dk" />
        <div className="grid contents__head">
          <h2 id="icindekiler-title" className="title title--md c-6">
            On bölüm, <em>bir soru.</em>
          </h2>
          <p className="c-5 s-8 muted reveal">
            Sayfa yukarıdan aşağıya bir araştırma raporu gibi akar. Her bölüm bir soruyla biter; bir sonraki bölüm o
            soruyu cevaplar. İsterseniz doğrudan bir bölüme atlayın.
          </p>
        </div>
        <ol className="contents" role="list">
          {rest.map((c, i) => (
            <li key={c.id} className="reveal" style={{ "--i": i % 4 }}>
              <a href={`#${c.id}`}>
                <span className="contents__n">{pad(c.n)}</span>
                <span className="contents__t">{c.label}</span>
                <span className="contents__d">{c.desc}</span>
                <Arrow dir="down" />
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
