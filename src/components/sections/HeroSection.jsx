import React from "react";

export default function HeroSection() {
  return (
    <section className="hero-section">
      <div className="hero-spotlight"></div>
      <div className="container mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
          <div className="py-24">
            <p className="hero-subtitle text-cream-light mb-4 font-body">
              TEKNOLOJİYE NE KADAR
            </p>
            <h1 className="hero-title text-6xl md:text-8xl font-heading leading-tight">
              BAĞIMLISIN?
            </h1>
            <p className="mt-6 max-w-xl text-cream-muted">
              Dijital obezite ve akademik erteleme arasındaki ilişkiyi keşfedin.
              Anket sonuçlarına dayalı analizler, hipotez testleri ve öneriler
              burada.
            </p>
            <div className="mt-8 flex items-center gap-4">
              <button className="btn-primary">Araştırmayı İncele</button>
              <button className="btn-outline">Verileri Görüntüle</button>
            </div>
          </div>
          {/* Sağ tarafta responsive görsel */}
          <div className="relative flex items-center justify-center py-12 lg:py-0">
            {/* Arka plan efekti */}
            <div className="absolute inset-0 hero-spotlight w-[400px] h-[400px] md:w-[480px] md:h-[480px] rounded-full opacity-30 blur-3xl"></div>
            {/* Görsel */}
            <img
              src="/assets/digital.png"
              alt="Dijital alışkanlık illüstrasyonu"
              className="relative z-10 w-[280px] sm:w-[340px] md:w-[400px] lg:w-[480px] xl:w-[540px] h-auto object-contain drop-shadow-2xl animate-float"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
