import React from "react";
import {
  H1Correlation,
  H2Regression,
  H3DifferenceTests,
  H4Mediation,
  H5Threshold,
  H6Moderation,
} from "./index";

/**
 * Hipotez bileşenleri haritası
 */
const HYPOTHESIS_COMPONENTS = {
  h1: H1Correlation,
  h2: H2Regression,
  h3: H3DifferenceTests,
  h4: H4Mediation,
  h5: H5Threshold,
  h6: H6Moderation,
};

/**
 * Hipotez başlıkları
 */
const HYPOTHESIS_TITLES = {
  h1: {
    title: "H1: Korelasyon Analizi",
    subtitle: "Dijital obezite ile akademik erteleme arasındaki ilişkinin incelenmesi",
  },
  h2: {
    title: "H2: Regresyon Analizi",
    subtitle: "Dijital obezitenin akademik ertelemeyi yordama gücü",
  },
  h3: {
    title: "H3: Fark Testleri (ANOVA / T-Test)",
    subtitle: "Demografik değişkenlere göre grup farklılıkları",
  },
  h4: {
    title: "H4: Aracılık Etkisi (Mediation)",
    subtitle: "Ekran süresinin aracı rol analizi",
  },
  h5: {
    title: "H5: Eşik Analizi (Threshold)",
    subtitle: "Kritik ekran süresi eşik değerinin belirlenmesi",
  },
  h6: {
    title: "H6: Moderasyon Analizi (FoMO)",
    subtitle: "FoMO'nun düzenleyici etkisinin incelenmesi",
  },
};

/**
 * Hipotez Sayfası Bileşeni
 * Seçilen hipoteze göre ilgili analiz bileşenini render eder
 */
export default function HypothesisPage({ data, activeHypothesis = "h1" }) {
  const Component = HYPOTHESIS_COMPONENTS[activeHypothesis];
  const titleInfo = HYPOTHESIS_TITLES[activeHypothesis];

  if (!Component) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Hipotez bulunamadı</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Sayfa Başlığı */}
      <div className="bg-gradient-to-r from-primary/5 to-primary/10 rounded-2xl p-6 border border-primary/20">
        <h2 className="text-2xl font-bold text-foreground mb-1">
          {titleInfo.title}
        </h2>
        <p className="text-muted-foreground">
          {titleInfo.subtitle}
        </p>
      </div>

      {/* Hipotez İçeriği */}
      <div className="bg-card rounded-2xl border shadow-sm p-6">
        <Component data={data} />
      </div>
    </div>
  );
}
