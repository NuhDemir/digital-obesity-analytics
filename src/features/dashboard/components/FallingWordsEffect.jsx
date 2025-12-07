import React, { useEffect, useRef } from "react";
import "@/styles/falling-words.css";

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

export default function FallingWordsEffect({ count = 14 }) {
  const containerRef = useRef();
  const wordsRef = useRef([]);

  useEffect(() => {
    const words = Array.from({ length: count }).map((_, i) => {
      const word = WORDS[Math.floor(Math.random() * WORDS.length)];
      return {
        text: word,
        x: randomBetween(5, 90),
        y: randomBetween(-20, 100),
        speed: randomBetween(0.3, 1.1),
        size: randomBetween(1, 1.5),
        highlight: Math.random() > 0.8,
      };
    });
    wordsRef.current = words;
    let running = true;
    function animate() {
      if (!running) return;
      wordsRef.current.forEach((w) => {
        w.y += w.speed;
        if (w.y > 110) {
          w.y = randomBetween(-20, -5);
          w.x = randomBetween(5, 90);
          w.text = WORDS[Math.floor(Math.random() * WORDS.length)];
          w.speed = randomBetween(0.3, 1.1);
          w.size = randomBetween(1, 1.5);
          w.highlight = Math.random() > 0.8;
        }
      });
      if (containerRef.current) {
        Array.from(containerRef.current.children).forEach((el, i) => {
          const w = wordsRef.current[i];
          el.style.transform = `translate(-50%, 0) translate(${w.x}vw, ${w.y}vh) scale(${w.size})`;
          el.style.opacity = w.highlight ? 0.18 : 0.13;
        });
      }
      requestAnimationFrame(animate);
    }
    animate();
    return () => {
      running = false;
    };
  }, [count]);

  return (
    <div className="falling-words-container" ref={containerRef} aria-hidden>
      {Array.from({ length: count }).map((_, i) => {
        const w = wordsRef.current[i] || {};
        return (
          <span
            key={i}
            className={
              "falling-word" + (w.highlight ? " falling-word--highlight" : "")
            }
            style={{ left: `${w.x || 50}vw`, top: `${w.y || 0}vh` }}
          >
            {w.text || WORDS[i % WORDS.length]}
          </span>
        );
      })}
    </div>
  );
}
