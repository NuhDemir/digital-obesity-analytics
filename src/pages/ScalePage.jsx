import React, { useState, useMemo } from "react";
import Navbar from "../components/layout/Navbar";
import { useDataFetch } from "../hooks";
import { FileText, Info, Eye } from "lucide-react";
import { SURVEY_SCALES, calculateItemStats } from "./scale/scaleUtils";
import ScaleQuickNav from "./scale/ScaleQuickNav";
import ScaleSummaryCard from "./scale/ScaleSummaryCard";
import ScaleSection from "./scale/ScaleSection";
import ScaleItemDetailModal from "./scale/ScaleItemDetailModal";

/**
 * Scale Page - Ölçekler ve Sorular
 *
 * Araştırmada kullanılan tüm ölçek maddelerini listeler ve
 * her madde için yanıt dağılımını görselleştirir.
 *
 * Cache-first: Instant load from localStorage, no network requests
 */

export default function ScalePage() {
  const { data: responsesData, isLoading: loading } = useDataFetch("responses");
  const [search, setSearch] = useState("");
  const [selectedScale, setSelectedScale] = useState(null);
  const [detailItem, setDetailItem] = useState(null);
  const data = responsesData?.data || [];

  // Filtreli ölçekler ve maddeler (arama)
  const filteredScales = useMemo(() => {
    if (!search) return SURVEY_SCALES;
    const s = search.toLowerCase();
    return SURVEY_SCALES.map((scale) => ({
      ...scale,
      items: scale.items.filter(
        (item) =>
          item.text.toLowerCase().includes(s) ||
          scale.title.toLowerCase().includes(s)
      ),
    })).filter((scale) => scale.items.length > 0);
  }, [search]);

  // Toplam madde ve katılımcı
  const totalItems = SURVEY_SCALES.reduce(
    (sum, scale) => sum + scale.items.length,
    0
  );

  if (loading) {
    return (
      <div className="min-h-screen gradient-forest flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-accent-gold border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-cream-muted">Veriler yükleniyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-forest relative overflow-hidden">
      <Navbar />
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-8 right-4 sm:top-20 sm:right-20 w-48 h-48 sm:w-96 sm:h-96 bg-accent-gold/5 rounded-full blur-xl sm:blur-3xl" />
        <div className="absolute bottom-8 left-4 sm:bottom-20 sm:left-20 w-36 h-36 sm:w-72 sm:h-72 bg-accent-teal/5 rounded-full blur-xl sm:blur-3xl" />
      </div>
      {/* Main Content */}
      <section className="relative z-10 pt-24 sm:pt-28 pb-10 sm:pb-16 px-2 sm:px-4 md:px-6">
        <div className="container mx-auto max-w-2xl md:max-w-3xl lg:max-w-4xl">
          {/* Header */}
          <div className="text-center mb-8 sm:mb-12">
            <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-forest-700/50 border border-cream-dark/20 mb-4 sm:mb-6 animate-fade-in">
              <FileText className="w-4 h-4 text-accent-gold" />
              <span className="text-cream-muted text-xs sm:text-sm">
                Araştırma Araçları
              </span>
            </div>
            <h1 className="fluid-3xl font-heading text-cream-light leading-tight mb-2 sm:mb-4 animate-fade-in">
              Kullanılan Ölçekler ve
              <br />
              <span className="text-accent-gold">Madde Analizi</span>
            </h1>
            <p className="fluid-base text-cream-muted max-w-xl mx-auto animate-fade-in">
              Araştırmada kullanılan tüm ölçek maddeleri ve her madde için yanıt
              dağılımları. Maddelere tıklayarak detaylı istatistikleri
              görüntüleyebilirsiniz.
            </p>
          </div>
          {/* QuickNav & Özet Kartlar */}
          <ScaleQuickNav
            scales={SURVEY_SCALES}
            onSelectScale={(id) => setSelectedScale(id)}
            onSearch={setSearch}
            searchValue={search}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 mb-6 sm:mb-8">
            {SURVEY_SCALES.map((scale) => (
              <ScaleSummaryCard
                key={scale.id}
                scale={scale}
                participantCount={data.length}
                itemCount={scale.items.length}
                onClick={() => setSelectedScale(scale.id)}
              />
            ))}
          </div>
          {/* Seçili ölçek veya arama sonucu */}
          <div className="space-y-3 sm:space-y-4">
            {(selectedScale
              ? filteredScales.filter((s) => s.id === selectedScale)
              : filteredScales
            ).map((scale) => (
              <ScaleSection
                key={scale.id}
                scale={scale}
                data={data}
                onItemClick={(item) =>
                  setDetailItem({
                    item,
                    stats: calculateItemStats(data, item.code),
                  })
                }
              />
            ))}
          </div>
          {/* Data Quality Note */}
          <div className="mt-6 sm:mt-8 text-center">
            <p className="text-cream-muted/60 text-xs sm:text-sm">
              Veriler{" "}
              <span className="text-cream-muted">{data?.length || 0}</span>{" "}
              katılımcı üzerinden hesaplanmıştır. Dikkat kontrolünden geçen
              yanıtlar dahil edilmiştir.
            </p>
          </div>
        </div>
      </section>
      {/* Soru Detay Modalı */}
      <ScaleItemDetailModal
        open={!!detailItem}
        onClose={() => setDetailItem(null)}
        item={detailItem?.item || {}}
        stats={detailItem?.stats}
      >
        {/* İstatistik grafiği veya ek bilgiler buraya eklenebilir */}
      </ScaleItemDetailModal>
    </div>
  );
}
