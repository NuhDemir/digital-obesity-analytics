import React, { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { CHAPTERS } from "@/shared/config/chapters";
import { useStudy } from "@/features/study";
import { useActiveSection } from "./hooks/useActiveSection";
import { useHideOnScroll } from "./hooks/useHideOnScroll";
import { useScrollRestoration } from "./hooks/useScrollRestoration";
import { useToast } from "./hooks/useToast";
import { ScrollProgress } from "./components/ScrollProgress/ScrollProgress";
import { SiteHeader } from "./components/SiteHeader/SiteHeader";
import { MobileMenu } from "./components/MobileMenu/MobileMenu";
import { ChapterIndicator } from "./components/ChapterIndicator/ChapterIndicator";
import { SiteFooter } from "./components/SiteFooter/SiteFooter";
import { Toast } from "./components/Toast/Toast";

const CHAPTER_IDS = CHAPTERS.map((c) => c.id);

/** Sayfa iskeleti: üst bar, mobil menü, bölüm göstergesi, altbilgi, bildirim. */
export function Shell({ children }) {
  const location = useLocation();
  const isHome = location.pathname === "/";
  const { study, refresh, isSyncing, fetchedAt } = useStudy();
  const active = useActiveSection(isHome ? CHAPTER_IDS : [], [location.pathname, !!study]);
  const hidden = useHideOnScroll();
  const toast = useToast();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef(null);

  useScrollRestoration(location);
  useEffect(() => document.documentElement.classList.add("js"), []);
  useEffect(() => setMenuOpen(false), [location.pathname, location.hash]);

  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const onRefresh = useCallback(async () => {
    const res = await refresh();
    toast.show(res.success ? "Veri Google Sheets'ten yenilendi." : `Yenilenemedi: ${res.error}`);
  }, [refresh, toast.show]);

  return (
    <>
      <a className="skip-link" href="#icerik">
        İçeriğe geç
      </a>
      <ScrollProgress />
      <SiteHeader
        isHome={isHome}
        active={active}
        hidden={hidden}
        menuOpen={menuOpen}
        onMenuToggle={() => setMenuOpen((v) => !v)}
        menuButtonRef={menuButton}
      />
      <MobileMenu open={menuOpen} onClose={closeMenu} isHome={isHome} active={active} returnFocusRef={menuButton} />
      <main id="icerik">{children}</main>
      {isHome && <ChapterIndicator active={active} />}
      <SiteFooter isHome={isHome} onRefresh={onRefresh} isSyncing={isSyncing} fetchedAt={fetchedAt} n={study?.n} />
      <Toast message={toast.message} onDismiss={toast.dismiss} />
    </>
  );
}
