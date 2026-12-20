import React from "react";

const TICKS = Array.from({ length: 24 }, (_, i) => {
  const a = (i / 24) * Math.PI * 2 - Math.PI / 2;
  return { i, a, major: i % 6 === 0 };
});

/**
 * 24 saatlik kadran. Dış halka ekran, iç halka uyku. Halkaların dolumunu
 * üst bileşen screenRef/sleepRef üzerinden ayarlar (stroke-dasharray, pathLength = 24).
 */
export function Dial({ screenHours, sleepHours, screenRef, sleepRef, centerRef, label }) {
  return (
    <div className="dial" role="img" aria-label={label}>
      <svg viewBox="0 0 400 400" aria-hidden="true">
        <circle cx="200" cy="200" r="198" fill="var(--paper-3)" stroke="var(--line)" />
        {TICKS.map((t) => (
          <g key={t.i}>
            <line
              x1={200 + Math.cos(t.a) * (t.major ? 182 : 188)}
              y1={200 + Math.sin(t.a) * (t.major ? 182 : 188)}
              x2={200 + Math.cos(t.a) * 194}
              y2={200 + Math.sin(t.a) * 194}
              stroke="var(--t4)"
              strokeWidth={t.major ? 1.5 : 1}
            />
            {t.major && (
              <text
                x={200 + Math.cos(t.a) * 168}
                y={200 + Math.sin(t.a) * 168 + 4}
                textAnchor="middle"
                fontSize="11"
                fill="var(--t3)"
                fontFamily="var(--font-mono)"
              >
                {String(t.i).padStart(2, "0")}
              </text>
            )}
          </g>
        ))}
        <g transform="rotate(-90 200 200)">
          <circle cx="200" cy="200" r="138" fill="none" stroke="var(--paper-2)" strokeWidth="24" />
          <circle
            ref={screenRef}
            cx="200"
            cy="200"
            r="138"
            fill="none"
            stroke="var(--forest-2)"
            strokeWidth="24"
            pathLength="24"
            strokeDasharray={`${screenHours} 24`}
          />
          <circle cx="200" cy="200" r="104" fill="none" stroke="var(--paper-2)" strokeWidth="16" />
          <circle
            ref={sleepRef}
            cx="200"
            cy="200"
            r="104"
            fill="none"
            stroke="var(--blue)"
            strokeWidth="16"
            pathLength="24"
            strokeDasharray={`${sleepHours} 24`}
          />
        </g>
      </svg>
      <div className="dial__center" aria-hidden="true">
        <span className="num" ref={centerRef}>
          {screenHours.toLocaleString("tr-TR", { maximumFractionDigits: 1, minimumFractionDigits: 1 })}
        </span>
        <span className="mono muted">saat / gün ekran</span>
      </div>
    </div>
  );
}
