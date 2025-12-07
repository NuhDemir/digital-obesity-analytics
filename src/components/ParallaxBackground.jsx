import React, { useEffect, useRef } from "react";
import "../styles/parallax.css";

// Parallax efektli arka plan (modüler, her sayfada kullanılabilir)
export default function ParallaxBackground() {
  const layer1 = useRef();
  const layer2 = useRef();
  const layer3 = useRef();

  useEffect(() => {
    function handleMouseMove(e) {
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      if (layer1.current)
        layer1.current.style.transform = `translate(-50%, -50%) scale(1.05) translate(${
          x * 20
        }px, ${y * 20}px)`;
      if (layer2.current)
        layer2.current.style.transform = `translate(-50%, -50%) scale(1.1) translate(${
          x * 40
        }px, ${y * 40}px)`;
      if (layer3.current)
        layer3.current.style.transform = `translate(-50%, -50%) scale(1.15) translate(${
          x * 60
        }px, ${y * 60}px)`;
    }
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div className="parallax-bg">
      <div className="parallax-layer parallax-layer--1" ref={layer1} />
      <div className="parallax-layer parallax-layer--2" ref={layer2} />
      <div className="parallax-layer parallax-layer--3" ref={layer3} />
    </div>
  );
}
