import React, { useEffect, useRef, useState } from "react";
import "@/styles/falling-words-stack.css";

const WORDS = [
  "bağımlılık",
  "ekran",
  "bildirim",
  "sosyal medya",
  "dopamin",
  "kaydır",
  "kontrolsüz",
  "scroll",
  "uyarıcı",
  "zaman kaybı",
  "dijital obezite",
  "tükenmişlik",
  "uykusuzluk",
  "multitasking",
  "dikkat",
  "like",
  "paylaşım",
  "takipçi",
  "trend",
  "algoritma",
  "mükemmeliyetçilik",
  "stres",
  "fomo",
  "influencer",
  "viral",
];

function randomBetween(a, b) {
  return Math.random() * (b - a) + a;
}

const GROUND_HEIGHT = 38; // px
const WORD_HEIGHT = 36; // px (yaklaşık, responsive için clamp ile ayarlanır)
const MIN_OPACITY = 0.04;
const MAX_OPACITY = 0.09;
const MIN_BLUR = 1.2;
const MAX_BLUR = 2.2;
const MIN_VY = 1.2;
const MAX_VY = 2.7;
const GRAVITY = 0.45;
const BOUNCE_FACTOR = 0.32;
const HORIZONTAL_JITTER = 2.5;

export default function FallingWordsStackEffect({ count = 10 }) {
  const containerRef = useRef();
  const [stack, setStack] = useState([]); // birikmiş kelimeler
  const [falling, setFalling] = useState([]); // düşen kelimeler

  // Otomatik kelime düşür (her 1.2 saniyede bir)
  useEffect(() => {
    const interval = setInterval(() => {
      dropWord();
    }, 1200);
    return () => clearInterval(interval);
  }, []);

  // Yeni kelimeyi düşür
  function dropWord() {
    setFalling((prev) => [
      ...prev,
      {
        id: Date.now() + Math.random(),
        text: WORDS[Math.floor(Math.random() * WORDS.length)],
        x:
          randomBetween(10, 85) +
          randomBetween(-HORIZONTAL_JITTER, HORIZONTAL_JITTER),
        y: -WORD_HEIGHT,
        vy: randomBetween(MIN_VY, MAX_VY),
        bounce: 0,
        highlight: false,
        opacity: randomBetween(MIN_OPACITY, MAX_OPACITY),
        blur: randomBetween(MIN_BLUR, MAX_BLUR),
        color: "rgba(212,196,168,0.7)", // soft background blend
      },
    ]);
  }

  // Animasyon döngüsü
  useEffect(() => {
    let running = true;
    function animate() {
      setFalling((prev) => {
        return prev
          .map((w) => {
            // Yere çarpma
            const groundY =
              window.innerHeight - GROUND_HEIGHT - stack.length * WORD_HEIGHT;
            if (w.y + w.vy >= groundY) {
              // Sekme efekti
              if (w.bounce < 1) {
                return {
                  ...w,
                  y: groundY,
                  vy: -w.vy * BOUNCE_FACTOR,
                  bounce: w.bounce + 1,
                };
              } else {
                setStack((s) => [
                  ...s,
                  {
                    ...w,
                    y: groundY,
                    x: w.x,
                    highlight: w.highlight,
                    opacity: w.opacity,
                    blur: w.blur,
                    color: w.color,
                  },
                ]);
                return null;
              }
            }
            // Yerçekimi
            return { ...w, y: w.y + w.vy, vy: w.vy + GRAVITY };
          })
          .filter(Boolean);
      });
      if (running) requestAnimationFrame(animate);
    }
    animate();
    return () => {
      running = false;
    };
  }, [stack.length]);

  // Yığın çok büyürse eski kelimeleri sil
  useEffect(() => {
    if (stack.length > 12) {
      setStack((s) => s.slice(s.length - 12));
    }
  }, [stack]);

  return (
    <div
      className="falling-words-stack-container"
      ref={containerRef}
      aria-hidden
    >
      {/* Zemin */}
      <div className="falling-words-ground" />
      {/* Düşen kelimeler */}
      {falling.map((w) => (
        <span
          key={w.id}
          className="falling-word-stack"
          style={{
            left: `${w.x}vw`,
            top: `${w.y}px`,
            opacity: w.opacity,
            filter: `blur(${w.blur}px)`,
            color: w.color,
            zIndex: 10,
            pointerEvents: "none",
            transition: "opacity 0.3s, filter 0.3s",
          }}
        >
          {w.text}
        </span>
      ))}
      {/* Yığındaki kelimeler */}
      {stack.map((w, i) => (
        <span
          key={"stack-" + i + w.id}
          className="falling-word-stack"
          style={{
            left: `${w.x}vw`,
            top: `${
              window.innerHeight -
              GROUND_HEIGHT -
              (stack.length - 1 - i) * WORD_HEIGHT
            }px`,
            opacity: w.opacity,
            filter: `blur(${w.blur}px)`,
            color: w.color,
            zIndex: 5 + i,
            pointerEvents: "none",
            transition: "opacity 0.3s, filter 0.3s",
          }}
        >
          {w.text}
        </span>
      ))}
    </div>
  );
}
