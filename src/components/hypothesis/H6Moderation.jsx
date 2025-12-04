import React from "react";
import HypothesisPlaceholder from "./HypothesisPlaceholder";
import { Shuffle } from "lucide-react";

/**
 * H6: Moderasyon (FoMO) Görünümü (Placeholder)
 *
 * Hipotez: "FoMO (Fear of Missing Out) düzeyi, dijital obezite ile akademik
 * erteleme arasındaki ilişkiyi düzenleyici (moderatör) etki göstermektedir."
 */
export default function H6Moderation({ data }) {
  return (
    <HypothesisPlaceholder
      title="H6: Moderasyon Analizi (FoMO)"
      description="FoMO'nun dijital obezite-akademik erteleme ilişkisi üzerindeki düzenleyici (moderator) etkisini test eden hiyerarşik regresyon analizi. Etkileşim terimi ve koşullu etkiler raporlanacak."
      icon={Shuffle}
    />
  );
}
