import React, { useEffect, useRef, useState } from "react";
import "./sound-toggle.css";

const SRC = "/assets/digital.mp3";
const VOLUME = 0.3;

/** İsteğe bağlı fon müziği: varsayılan kapalı, ilk tıklamada indirilir, yumuşak açılıp kapanır. */
export function SoundToggle() {
  const audio = useRef(null);
  const raf = useRef(0);
  const [on, setOn] = useState(false);

  const fade = (el, to, done) => {
    cancelAnimationFrame(raf.current);
    const from = el.volume;
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 900);
      el.volume = from + (to - from) * k;
      if (k < 1) raf.current = requestAnimationFrame(step);
      else done?.();
    };
    raf.current = requestAnimationFrame(step);
  };

  const toggle = async () => {
    if (!audio.current) {
      audio.current = Object.assign(new Audio(SRC), { loop: true, preload: "none", volume: 0 });
    }
    const a = audio.current;
    if (on) {
      setOn(false);
      fade(a, 0, () => a.pause());
      return;
    }
    try {
      await a.play();
      setOn(true);
      fade(a, VOLUME);
    } catch {
      setOn(false);
    }
  };

  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      audio.current?.pause();
    },
    []
  );

  return (
    <button type="button" className="sound" aria-pressed={on} onClick={toggle}>
      <span className="sound__bars" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
      <span>{on ? "Ses açık" : "Ses kapalı"}</span>
    </button>
  );
}
