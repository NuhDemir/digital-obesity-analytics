import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

/**
 * Hypothesis Page Header
 * Reusable header component for hypothesis pages
 */
export function HypothesisPageHeader({ title, backLink = "/hypotheses" }) {
  return (
    <div className="mb-8">
      <Link
        to={backLink}
        className="inline-flex items-center gap-2 text-cream-dark hover:text-cream-light transition-colors mb-6 group"
      >
        <ArrowLeft
          size={20}
          className="group-hover:-translate-x-1 transition-transform"
        />
        <span>Tüm Hipotezler</span>
      </Link>
      <h1 className="text-4xl md:text-5xl font-bold text-cream-light mb-4">
        {title}
      </h1>
    </div>
  );
}

export default HypothesisPageHeader;
