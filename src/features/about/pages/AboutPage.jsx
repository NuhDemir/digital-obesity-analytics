import React from "react";
import { Link } from "react-router-dom";
import { Navbar } from "@/components/layout";

/**
 * About Page
 * Feature-driven architecture
 * Max 200 lines
 */

const teamMembers = [
  {
    name: "Araştırmacı 1",
    role: "Proje Lideri",
    department: "Bilgisayar Mühendisliği",
    avatar: "👨‍💻",
  },
  {
    name: "Araştırmacı 2",
    role: "Veri Analisti",
    department: "İstatistik",
    avatar: "👩‍🔬",
  },
  {
    name: "Araştırmacı 3",
    role: "Anket Tasarımcısı",
    department: "Psikoloji",
    avatar: "👨‍🏫",
  },
  {
    name: "Araştırmacı 4",
    role: "Geliştirici",
    department: "Yazılım Mühendisliği",
    avatar: "👩‍💻",
  },
];

const methodology = [
  {
    step: "01",
    title: "Literatür Taraması",
    description:
      "Dijital obezite ve akademik erteleme konularında kapsamlı literatür taraması yapıldı.",
  },
  {
    step: "02",
    title: "Anket Tasarımı",
    description:
      "Geçerliliği ve güvenilirliği test edilmiş ölçekler kullanılarak anket formu oluşturuldu.",
  },
  {
    step: "03",
    title: "Veri Toplama",
    description:
      "Üniversite öğrencilerinden online anket yoluyla veriler toplandı (n=143).",
  },
  {
    step: "04",
    title: "İstatistiksel Analiz",
    description:
      "SPSS ile korelasyon, regresyon ve t-testi analizleri gerçekleştirildi.",
  },
  {
    step: "05",
    title: "Sonuçların Yorumlanması",
    description:
      "Elde edilen bulgular literatür ışığında değerlendirildi ve raporlandı.",
  },
];

const tools = [
  { name: "React", icon: "⚛️", description: "Frontend Framework" },
  { name: "Tailwind CSS", icon: "🎨", description: "Styling" },
  { name: "MongoDB", icon: "🍃", description: "Database" },
  { name: "SPSS", icon: "📊", description: "İstatistik Analizi" },
  { name: "Netlify", icon: "🚀", description: "Deployment" },
  { name: "Vite", icon: "⚡", description: "Build Tool" },
];

export function AboutPage() {
  return (
    <div className="min-h-screen gradient-forest">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-32 pb-16 px-6">
        <div className="container mx-auto text-center">
          <span className="inline-block px-4 py-2 rounded-full bg-cream/10 text-cream-light text-sm font-body mb-6 animate-fade-in">
            Araştırma Hakkında
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-6xl text-cream-light mb-6 animate-fade-in font-bold">
            Hakkımızda
          </h1>
          <p className="text-cream-muted text-lg md:text-xl max-w-2xl mx-auto animate-fade-in">
            Bu araştırma, üniversite öğrencilerinin dijital alışkanlıkları ile
            akademik erteleme davranışları arasındaki ilişkiyi incelemektedir.
          </p>
        </div>
      </section>

      {/* Research Goal */}
      <section className="py-12 px-6">
        <div className="container mx-auto">
          <div className="bg-forest-800/50 backdrop-blur-sm border border-cream/10 rounded-3xl p-8 md:p-12 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <div>
                <h2 className="text-2xl md:text-3xl text-cream-light mb-4 font-bold">
                  Araştırmanın Amacı
                </h2>
                <p className="text-cream-muted mb-4">
                  Bu çalışma, dijital obezite kavramı çerçevesinde üniversite
                  öğrencilerinin teknoloji kullanım alışkanlıklarını ve bu
                  alışkanlıkların akademik erteleme davranışı üzerindeki
                  etkilerini araştırmayı amaçlamaktadır.
                </p>
                <p className="text-cream-muted">
                  Araştırma, sosyal medya kullanımı, dijital oyun
                  alışkanlıkları, ekran süresi ve uyku kalitesi gibi
                  değişkenlerin akademik performans ve erteleme davranışı
                  üzerindeki etkilerini incelemektedir.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-forest-900/50 rounded-2xl p-6 text-center">
                  <p className="text-4xl text-cream-light mb-2 font-bold">
                    143
                  </p>
                  <p className="text-cream-muted text-sm">Katılımcı</p>
                </div>
                <div className="bg-forest-900/50 rounded-2xl p-6 text-center">
                  <p className="text-4xl text-cream-light mb-2 font-bold">6</p>
                  <p className="text-cream-muted text-sm">Hipotez</p>
                </div>
                <div className="bg-forest-900/50 rounded-2xl p-6 text-center">
                  <p className="text-4xl text-cream-light mb-2 font-bold">
                    0.87
                  </p>
                  <p className="text-cream-muted text-sm">Cronbach α</p>
                </div>
                <div className="bg-forest-900/50 rounded-2xl p-6 text-center">
                  <p className="text-4xl text-cream-light mb-2 font-bold">
                    2024
                  </p>
                  <p className="text-cream-muted text-sm">Araştırma Yılı</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Methodology */}
      <section className="py-12 px-6">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl text-cream-light mb-4 font-bold">
              Metodoloji
            </h2>
            <p className="text-cream-muted max-w-xl mx-auto">
              Araştırma sürecimizin adımları
            </p>
          </div>

          <div className="space-y-4">
            {methodology.map((item, index) => (
              <div
                key={item.step}
                className="bg-forest-800/50 backdrop-blur-sm border border-cream/10 rounded-2xl p-6 flex items-start gap-6 hover:bg-forest-800/70 transition-all animate-fade-in"
                style={{ animationDelay: `${0.1 * index}s` }}
              >
                <div className="w-16 h-16 rounded-2xl bg-cream/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-2xl text-cream-light font-bold">
                    {item.step}
                  </span>
                </div>
                <div>
                  <h3 className="text-xl text-cream-light mb-2 font-semibold">
                    {item.title}
                  </h3>
                  <p className="text-cream-muted">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tools */}
      <section className="py-12 px-6">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl text-cream-light mb-4 font-bold">
              Kullanılan Teknolojiler
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {tools.map((tool, index) => (
              <div
                key={tool.name}
                className="bg-forest-800/50 backdrop-blur-sm border border-cream/10 rounded-2xl p-6 text-center hover:bg-forest-800/70 transition-all animate-fade-in"
                style={{ animationDelay: `${0.05 * index}s` }}
              >
                <div className="text-4xl mb-3">{tool.icon}</div>
                <h4 className="text-cream-light font-semibold mb-1">
                  {tool.name}
                </h4>
                <p className="text-cream-muted text-xs">{tool.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export default AboutPage;
