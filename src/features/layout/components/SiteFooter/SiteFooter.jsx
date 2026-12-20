import React from "react";
import { Link } from "react-router-dom";
import { CHAPTERS } from "@/shared/config/chapters";
import { pad } from "@/shared/lib/format";
import { HYPOTHESES } from "@/features/hypotheses";
import { EXPORT_URL } from "@/features/study";
import { Arrow } from "@/shared/ui";
import { SectionLink } from "../SectionLink";
import "./site-footer.css";

const GITHUB = "https://github.com/NuhDemir/digital-obesity-analytics";

const formatDate = (iso) =>
  iso ? new Date(iso).toLocaleString("tr-TR", { dateStyle: "medium", timeStyle: "short" }) : "—";

export function SiteFooter({ isHome, onRefresh, isSyncing, fetchedAt, n }) {
  return (
    <footer className="site-footer theme-forest">
      <div className="wrap">
        <div className="site-footer__cols">
          <div>
            <p className="site-footer__label">Künye</p>
            <p className="site-footer__motto">Önce ölç, sonra karar ver.</p>
            <p className="small muted site-footer__privacy">
              Ad, e-posta ve yanıt saati sunucuda silinir; tarayıcıya yalnızca anonim puanlar gelir.
            </p>
          </div>
          <div>
            <p className="site-footer__label">Bölümler</p>
            <ul role="list">
              {CHAPTERS.slice(1).map((c) => (
                <li key={c.id}>
                  <SectionLink id={c.id} isHome={isHome}>
                    <small>{pad(c.n)}</small> {c.label}
                  </SectionLink>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="site-footer__label">Hipotezler</p>
            <ul role="list">
              {HYPOTHESES.map((h) => (
                <li key={h.id}>
                  <Link to={`/hipotez/${h.id}`} viewTransition>
                    <small>{h.code}</small> {h.method}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="site-footer__label">Veri</p>
            <ul role="list">
              <li>
                <span className="muted">
                  {n ?? "—"} yanıt · {formatDate(fetchedAt)}
                </span>
              </li>
              <li>
                <button type="button" onClick={onRefresh} disabled={isSyncing}>
                  {isSyncing ? "Yenileniyor…" : "Google Sheets'ten yenile"}
                </button>
              </li>
              <li>
                <a href={EXPORT_URL} download>
                  Anonim veri (JASP CSV)
                </a>
              </li>
              <li>
                <a href={GITHUB} target="_blank" rel="noreferrer">
                  Kaynak kod <Arrow dir="out" />
                </a>
              </li>
            </ul>
          </div>
        </div>
        <p className="site-footer__word" aria-hidden="true">
          Dijital <em>obezite</em>
        </p>
        <div className="site-footer__base">
          <span>Araştırma Yöntemleri dersi · Anket çalışması</span>
          <span>Nuh Demir ve ekip arkadaşları</span>
        </div>
      </div>
    </footer>
  );
}
