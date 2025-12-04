import React, { useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/layout/Navbar";

const resultsData = [
  {
    id: "H1",
    title: "Sosyal Medya ve Akademik Erteleme",
    result: "Kabul",
    correlation: 0.67,
    pValue: 0.001,
    interpretation:
      "Sosyal medya kullanım süresi ile akademik erteleme arasında pozitif yönlü orta düzeyde anlamlı bir ilişki bulunmuştur.",
  },
  {
    id: "H2",
    title: "Dijital Oyun ve Akademik Erteleme",
    result: "Kabul",
    correlation: 0.54,
    pValue: 0.003,
    interpretation:
      "Dijital oyun süresi ile akademik erteleme arasında pozitif yönlü zayıf-orta düzeyde anlamlı bir ilişki tespit edilmiştir.",
  },
  {
    id: "H3",
    title: "Ekran Süresi ve Akademik Performans",
    result: "Kabul",
    correlation: -0.42,
    pValue: 0.012,
    interpretation:
      "Toplam ekran süresi arttıkça GPA'nın düştüğü, negatif yönlü zayıf bir ilişki saptanmıştır.",
  },
  {
    id: "H4",
    title: "Cinsiyet ve Dijital Alışkanlıklar",
    result: "Kısmi Kabul",
    correlation: null,
    pValue: 0.047,
    interpretation:
      "Sosyal medya kullanımında cinsiyetler arası anlamlı fark bulunurken, oyun süresinde anlamlı fark saptanmamıştır.",
  },
  {
    id: "H5",
    title: "Uyku Kalitesi ve Ekran Süresi",
    result: "Kabul",
    correlation: -0.58,
    pValue: 0.002,
    interpretation:
      "Yatmadan önceki ekran kullanımı ile uyku kalitesi arasında negatif yönlü orta düzeyde anlamlı ilişki bulunmuştur.",
  },
  {
    id: "H6",
    title: "Sosyal Medya Bağımlılığı ve Erteleme",
    result: "Kabul",
    correlation: 0.73,
    pValue: 0.001,
    interpretation:
      "Sosyal medya bağımlılık düzeyi ile akademik erteleme eğilimi arasında güçlü pozitif ilişki tespit edilmiştir.",
  },
];

const summaryStats = [
  { label: "Toplam Örneklem", value: "143", icon: "👥" },
  { label: "Kabul Edilen Hipotez", value: "5/6", icon: "✓" },
  { label: "Ortalama p-değeri", value: "< 0.05", icon: "📊" },
  { label: "Güvenilirlik (α)", value: "0.87", icon: "🎯" },
];

export default function Results() {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <div className="min-h-screen gradient-forest">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-32 pb-16 px-6">
        <div className="container mx-auto text-center">
          <span className="inline-block px-4 py-2 rounded-full bg-cream/10 text-cream-light text-sm font-body mb-6 animate-fade-in">
            Araştırma Bulguları
          </span>
          <h1
            className="font-heading text-4xl md:text-5xl lg:text-6xl text-cream mb-6 animate-fade-in"
            style={{ animationDelay: "0.1s" }}
          >
            Sonuçlar
          </h1>
          <p
            className="font-body text-cream-light/80 text-lg md:text-xl max-w-2xl mx-auto animate-fade-in"
            style={{ animationDelay: "0.2s" }}
          >
            Dijital obezite ve akademik erteleme arasındaki ilişkiyi ortaya
            koyan istatistiksel analiz sonuçları
          </p>
        </div>
      </section>

      {/* Summary Stats */}
      <section className="py-8 px-6">
        <div className="container mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {summaryStats.map((stat, index) => (
              <div
                key={stat.label}
                className="bg-forest-800/50 backdrop-blur-sm border border-cream/10 rounded-2xl p-6 text-center animate-fade-in"
                style={{ animationDelay: `${0.1 * index}s` }}
              >
                <span className="text-3xl mb-2 block">{stat.icon}</span>
                <p className="font-heading text-2xl md:text-3xl text-cream mb-1">
                  {stat.value}
                </p>
                <p className="font-body text-cream-light/60 text-sm">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tabs */}
      <section className="py-8 px-6">
        <div className="container mx-auto">
          <div className="flex flex-wrap gap-2 justify-center mb-8">
            {[
              { id: "overview", label: "Genel Bakış" },
              { id: "details", label: "Detaylı Sonuçlar" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-3 rounded-full font-body text-sm transition-all ${
                  activeTab === tab.id
                    ? "bg-cream text-forest-900"
                    : "bg-cream/10 text-cream hover:bg-cream/20"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Results Content */}
      <section className="py-8 px-6">
        <div className="container mx-auto">
          {activeTab === "overview" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {resultsData.map((result, index) => (
                <div
                  key={result.id}
                  className="bg-forest-800/50 backdrop-blur-sm border border-cream/10 rounded-2xl p-6 hover:bg-forest-800/70 transition-all animate-fade-in"
                  style={{ animationDelay: `${0.1 * index}s` }}
                >
                  {/* Header */}
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-heading text-xl text-cream">
                      {result.id}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-body ${
                        result.result === "Kabul"
                          ? "bg-green-500/20 text-green-400"
                          : result.result === "Kısmi Kabul"
                          ? "bg-yellow-500/20 text-yellow-400"
                          : "bg-red-500/20 text-red-400"
                      }`}
                    >
                      {result.result}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="font-heading text-lg text-cream mb-3">
                    {result.title}
                  </h3>

                  {/* Stats */}
                  <div className="flex gap-4 mb-4">
                    {result.correlation !== null && (
                      <div className="flex-1 bg-forest-900/50 rounded-xl p-3 text-center">
                        <p className="font-body text-cream-light/60 text-xs mb-1">
                          Korelasyon
                        </p>
                        <p className="font-heading text-lg text-cream">
                          {result.correlation > 0 ? "+" : ""}
                          {result.correlation.toFixed(2)}
                        </p>
                      </div>
                    )}
                    <div className="flex-1 bg-forest-900/50 rounded-xl p-3 text-center">
                      <p className="font-body text-cream-light/60 text-xs mb-1">
                        p-değeri
                      </p>
                      <p className="font-heading text-lg text-cream">
                        {result.pValue}
                      </p>
                    </div>
                  </div>

                  {/* Interpretation */}
                  <p className="font-body text-cream-light/70 text-sm">
                    {result.interpretation}
                  </p>
                </div>
              ))}
            </div>
          )}

          {activeTab === "details" && (
            <div className="space-y-6">
              {resultsData.map((result, index) => (
                <div
                  key={result.id}
                  className="bg-forest-800/50 backdrop-blur-sm border border-cream/10 rounded-2xl p-6 md:p-8 animate-fade-in"
                  style={{ animationDelay: `${0.05 * index}s` }}
                >
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
                    {/* Hypothesis ID */}
                    <div className="text-center md:text-left">
                      <span className="font-heading text-4xl text-cream">
                        {result.id}
                      </span>
                      <span
                        className={`ml-3 px-3 py-1 rounded-full text-xs font-body ${
                          result.result === "Kabul"
                            ? "bg-green-500/20 text-green-400"
                            : result.result === "Kısmi Kabul"
                            ? "bg-yellow-500/20 text-yellow-400"
                            : "bg-red-500/20 text-red-400"
                        }`}
                      >
                        {result.result}
                      </span>
                    </div>

                    {/* Title & Description */}
                    <div className="md:col-span-2">
                      <h3 className="font-heading text-xl text-cream mb-2">
                        {result.title}
                      </h3>
                      <p className="font-body text-cream-light/70 text-sm">
                        {result.interpretation}
                      </p>
                    </div>

                    {/* Stats */}
                    <div className="flex gap-4 justify-center md:justify-end">
                      {result.correlation !== null && (
                        <div className="text-center">
                          <p className="font-body text-cream-light/60 text-xs mb-1">
                            r
                          </p>
                          <p className="font-heading text-2xl text-cream">
                            {result.correlation > 0 ? "+" : ""}
                            {result.correlation.toFixed(2)}
                          </p>
                        </div>
                      )}
                      <div className="text-center">
                        <p className="font-body text-cream-light/60 text-xs mb-1">
                          p
                        </p>
                        <p className="font-heading text-2xl text-cream">
                          {result.pValue}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-6">
        <div className="container mx-auto">
          <div className="bg-forest-800/30 border border-cream/10 rounded-3xl p-8 md:p-12 text-center">
            <h2 className="font-heading text-2xl md:text-3xl text-cream mb-4">
              Hipotezleri İnceleyin
            </h2>
            <p className="font-body text-cream-light/70 mb-8 max-w-xl mx-auto">
              Her hipotezin detaylı açıklamasını, test yöntemini ve
              değişkenlerini hipotezler sayfasında inceleyebilirsiniz.
            </p>
            <Link to="/hypotheses" className="btn-primary">
              Hipotezlere Git
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
