import React from "react";
import { Link } from "react-router-dom";
import { Arrow } from "../Icon/Icon";
import "./button.css";

/**
 * Tek buton bileşeni: `to` verilirse router Link, `href` verilirse <a>, yoksa <button>.
 * variant: "solid" | "line" · size: "md" | "lg" · arrow: ok yönü ya da false
 */
export function Button({ to, href, variant = "solid", size = "md", arrow = "right", className = "", children, ...rest }) {
  const cls = ["btn", `btn--${variant}`, size === "lg" && "btn--lg", className].filter(Boolean).join(" ");
  const content = (
    <>
      <span>{children}</span>
      {arrow && <Arrow dir={arrow} />}
    </>
  );
  if (to) {
    return (
      <Link to={to} className={cls} viewTransition {...rest}>
        {content}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} className={cls} {...rest}>
        {content}
      </a>
    );
  }
  return (
    <button type="button" className={cls} {...rest}>
      {content}
    </button>
  );
}

/** Altı çizili metin bağlantısı */
export function TextLink({ to, href, children, arrow = "right", ...rest }) {
  const content = (
    <>
      {arrow === "left" && <Arrow dir="left" />}
      {children}
      {arrow && arrow !== "left" && <Arrow dir={arrow} />}
    </>
  );
  return to ? (
    <Link to={to} className="link" viewTransition {...rest}>
      {content}
    </Link>
  ) : (
    <a href={href} className="link" {...rest}>
      {content}
    </a>
  );
}
