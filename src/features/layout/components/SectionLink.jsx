import React from "react";
import { Link } from "react-router-dom";

/**
 * Ana sayfadaysa #bölüm çapası, başka sayfadaysa /#bölüm rotası.
 * Menü, mobil menü ve altbilgi aynı davranışı buradan alır.
 */
export function SectionLink({ id, isHome, current, className, children, ...rest }) {
  if (isHome) {
    return (
      <a href={`#${id}`} className={className} aria-current={current ? "true" : undefined} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link to={`/#${id}`} className={className} {...rest}>
      {children}
    </Link>
  );
}
