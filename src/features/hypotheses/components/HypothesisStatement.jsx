import React from "react";
import { FileText } from "lucide-react";

/**
 * Hypothesis Statement Card
 * Displays the main hypothesis with method and criteria
 */
export function HypothesisStatement({ statement, method, criteria, children }) {
  return (
    <div className="bg-forest-700/30 backdrop-blur-sm rounded-xl p-6 mb-8 border border-cream-dark/10 hover:border-cream-dark/30 transition-all duration-300">
      <div className="flex items-start gap-4">
        <div className="p-3 bg-cream-dark/10 rounded-lg">
          <FileText size={24} className="text-cream-light" />
        </div>
        <div className="flex-1">
          <h2 className="text-xl font-bold text-cream-light mb-3">
            Hipotez İfadesi
          </h2>
          <p className="text-cream-dark leading-relaxed mb-4">{statement}</p>
          {(method || criteria) && (
            <div className="flex flex-wrap gap-4 text-sm text-cream-dark/70">
              {method && (
                <span>
                  <strong className="text-cream-light">Metod:</strong> {method}
                </span>
              )}
              {criteria && (
                <span>
                  <strong className="text-cream-light">Kriter:</strong>{" "}
                  {criteria}
                </span>
              )}
            </div>
          )}
          {children && <div className="mt-4">{children}</div>}
        </div>
      </div>
    </div>
  );
}

export default HypothesisStatement;
