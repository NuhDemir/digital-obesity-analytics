import React from "react";
import { Button } from "../Button/Button";
import "./data-state.css";

export function Skeleton({ h = 220 }) {
  return <div className="skeleton" style={{ height: h }} aria-hidden="true" />;
}

/** Yükleniyor / hata / içerik — üç durumu tek yerden yönetir. */
export function DataState({ isLoading, error, retry, children }) {
  if (error) {
    return (
      <div className="state" role="alert">
        <p className="state__title">Veri şu an yüklenemedi.</p>
        <p className="muted small">{String(error)}</p>
        <Button onClick={() => retry?.()}>Tekrar dene</Button>
      </div>
    );
  }
  if (isLoading) {
    return (
      <div className="state" aria-busy="true">
        <p className="muted">Anket verisi Google Sheets'ten okunuyor…</p>
        <Skeleton h={180} />
      </div>
    );
  }
  return children;
}
