import React from "react";
import HypothesisPlaceholder from "./HypothesisPlaceholder";
import { Target } from "lucide-react";

/**
 * H5: Eşik Analizi Görünümü (Placeholder)
 *
 * Hipotez: "Belirli bir ekran süresi eşiği aşıldığında dijital obezite ve
 * akademik erteleme düzeyleri anlamlı şekilde artmaktadır."
 */
export default function H5Threshold({ data }) {
  return (
    <HypothesisPlaceholder
      title="H5: Eşik Analizi (Threshold)"
      description="Günlük ekran süresinin kritik eşik değerini (cut-off point) belirleyen ROC analizi. Farklı ekran süresi gruplarında dijital obezite ve akademik erteleme düzeyleri karşılaştırılacak."
      icon={Target}
    />
  );
}
