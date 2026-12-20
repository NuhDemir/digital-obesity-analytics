import React, { useRef } from "react";
import { Bridge, SectionHead } from "@/shared/ui";
import { useScrollProgress } from "@/shared/hooks";
import { clamp01 } from "@/shared/lib/motion";
import { fmt, pct } from "@/shared/lib/format";
import { Dial } from "./Dial";
import "./day-dial.css";

const NOTE_AT = [0.15, 0.45, 0.72];

/** İmza anı 1: kaydırdıkça dolan 24 saatlik kadran. */
export function DayDial({ s }) {
  const root = useRef(null);
  const center = useRef(null);
  const screenRing = useRef(null);
  const sleepRing = useRef(null);
  const notes = useRef([]);

  useScrollProgress(
    root,
    (p) => {
      const a = clamp01(p / 0.5);
      const b = clamp01((p - 0.45) / 0.3);
      screenRing.current?.setAttribute("stroke-dasharray", `${s.screen.mean * a} 24`);
      sleepRing.current?.setAttribute("stroke-dasharray", `${s.sleep.mean * b} 24`);
      if (center.current) center.current.textContent = fmt(s.screen.mean * a, 1);
      notes.current.forEach((n, i) => n?.classList.toggle("is-on", p > NOTE_AT[i]));
    },
    { staticBelow: 900 }
  );

  const items = [
    [`${fmt(s.screen.median, 1)} sa`, "Medyan ekran süresi. Katılımcıların yarısı bunun üzerinde."],
    [pct(s.screen.over6), "Günde 6 saatten fazla ekran süresi olanların oranı."],
    [pct(s.sleep.under7), `7 saatten az uyuyanlar. Ortalama uyku ${fmt(s.sleep.mean, 1)} saat.`],
  ];

  return (
    <section className="day" id="gun" ref={root} aria-labelledby="gun-title">
      <div className="day__sticky">
        <div className="wrap">
          <SectionHead id="gun" meta="Kaynak: telefonun ekran süresi ayarı" />
          <div className="day__layout">
            <Dial
              screenRef={screenRing}
              sleepRef={sleepRing}
              centerRef={center}
              screenHours={s.screen.mean}
              sleepHours={s.sleep.mean}
              label={`24 saatlik gün: ortalama ${fmt(s.screen.mean, 1)} saat ekran, ${fmt(s.sleep.mean, 1)} saat uyku`}
            />
            <div>
              <h2 id="gun-title" className="title title--md">
                Uyanık saatlerin <em>{pct(s.screen.awakeShare)}'ı</em> telefon ekranında geçiyor.
              </h2>
              <p className="muted day__how">
                Öğrencilerden tahmin istemedik; telefonlarının ayarlar bölümündeki günlük ekran süresini yazmalarını
                istedik. Uyku süresi ise beyan.
              </p>
              <div className="day__legend">
                <span>
                  <i style={{ background: "var(--forest-2)" }} /> Ekran · {fmt(s.screen.mean, 1)} sa
                </span>
                <span>
                  <i style={{ background: "var(--blue)" }} /> Uyku · {fmt(s.sleep.mean, 1)} sa
                </span>
              </div>
              <ul className="day__notes" role="list">
                {items.map(([v, t], i) => (
                  <li key={t} ref={(n) => (notes.current[i] = n)}>
                    <span className="num">{v}</span>
                    <p className="small">{t}</p>
                  </li>
                ))}
              </ul>
              <Bridge>Bu kadar süre nereden geliyor? İrade eksikliği mi, yoksa başka bir şey mi?</Bridge>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
