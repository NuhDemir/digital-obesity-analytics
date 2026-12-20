import React from "react";
import { Link } from "react-router-dom";
import { NAV_CHAPTERS } from "@/shared/config/chapters";
import { pad } from "@/shared/lib/format";
import { SectionLink } from "../SectionLink";
import { SoundToggle } from "../SoundToggle/SoundToggle";
import "./site-header.css";

export function SiteHeader({ isHome, active, hidden, menuOpen, onMenuToggle, menuButtonRef }) {
  return (
    <header className="site-header" data-hidden={hidden && !menuOpen}>
      <Link to="/" className="site-header__brand" aria-label="Dijital Obezite, ana sayfa" viewTransition>
        Dijital Obezite
        <span>Anket çalışması</span>
      </Link>

      <nav className="site-header__nav" aria-label="Ana menü">
        <ul role="list">
          {NAV_CHAPTERS.map((c) => (
            <li key={c.id}>
              <SectionLink id={c.id} isHome={isHome} current={active === c.id}>
                <small>{pad(c.n)}</small>
                {c.nav}
              </SectionLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="site-header__end">
        <SoundToggle />
        <SectionLink id="bulgular" isHome={isHome} className="btn btn--solid site-header__cta">
          <span>Sonuçlara git</span>
        </SectionLink>
        <button
          ref={menuButtonRef}
          type="button"
          className="btn btn--line site-header__menu"
          aria-expanded={menuOpen}
          aria-controls="mobil-menu"
          onClick={onMenuToggle}
        >
          <span>{menuOpen ? "Kapat" : "Menü"}</span>
        </button>
      </div>
    </header>
  );
}
