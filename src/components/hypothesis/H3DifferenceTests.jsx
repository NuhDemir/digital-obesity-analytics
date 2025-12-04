import React from "react";
import HypothesisPlaceholder from "./HypothesisPlaceholder";
import { BarChart3 } from "lucide-react";

/**
 * H3: Fark Testleri Görünümü (Placeholder)
 *
 * Hipotez: "Dijital obezite ve akademik erteleme düzeyleri cinsiyete göre
 * anlamlı farklılık göstermektedir."
 */
export default function H3DifferenceTests({ data }) {
  return (
    <HypothesisPlaceholder
      title="H3: Fark Testleri (ANOVA / T-Test)"
      description="Cinsiyete göre dijital obezite ve akademik erteleme skorlarındaki farklılıkları test eden bağımsız örneklem t-testi. Cohen's d etki büyüklüğü raporlanacak."
      icon={BarChart3}
    />
  );
}
