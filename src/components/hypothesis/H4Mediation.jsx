import React from "react";
import HypothesisPlaceholder from "./HypothesisPlaceholder";
import { GitBranch } from "lucide-react";

/**
 * H4: Aracılık Etkisi Görünümü (Placeholder)
 *
 * Hipotez: "Ekran süresi, dijital obezite ile akademik erteleme arasındaki
 * ilişkide aracı rol üstlenmektedir."
 */
export default function H4Mediation({ data }) {
  return (
    <HypothesisPlaceholder
      title="H4: Aracılık Etkisi (Mediation)"
      description="Ekran süresinin dijital obezite ve akademik erteleme ilişkisindeki aracı (mediator) rolünü test eden Baron & Kenny (1986) modeli. Doğrudan, dolaylı ve toplam etki raporlanacak."
      icon={GitBranch}
    />
  );
}
