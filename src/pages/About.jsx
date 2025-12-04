import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/layout/Navbar";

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

export default function About() {
  return (
    <div className="min-h-screen gradient-forest">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-32 pb-16 px-6">
        <div className="container mx-auto text-center">
          <span className="inline-block px-4 py-2 rounded-full bg-cream/10 text-cream-light text-sm font-body mb-6 animate-fade-in">
            Araştırma Hakkında
          </span>
          <h1
            className="font-heading text-4xl md:text-5xl lg:text-6xl text-cream mb-6 animate-fade-in"
            style={{ animationDelay: "0.1s" }}
          >
            Hakkımızda
          </h1>
          <p
            className="font-body text-cream-light/80 text-lg md:text-xl max-w-2xl mx-auto animate-fade-in"
            style={{ animationDelay: "0.2s" }}
          >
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
                <h2 className="font-heading text-2xl md:text-3xl text-cream mb-4">
                  Araştırmanın Amacı
                </h2>
                <p className="font-body text-cream-light/80 mb-4">
                  Bu çalışma, dijital obezite kavramı çerçevesinde üniversite
                  öğrencilerinin teknoloji kullanım alışkanlıklarını ve bu
                  alışkanlıkların akademik erteleme davranışı üzerindeki
                  etkilerini araştırmayı amaçlamaktadır.
                </p>
                <p className="font-body text-cream-light/80">
                  Araştırma, sosyal medya kullanımı, dijital oyun
                  alışkanlıkları, ekran süresi ve uyku kalitesi gibi
                  değişkenlerin akademik performans ve erteleme davranışı
                  üzerindeki etkilerini incelemektedir.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-forest-900/50 rounded-2xl p-6 text-center">
                  <p className="font-heading text-4xl text-cream mb-2">143</p>
                  <p className="font-body text-cream-light/60 text-sm">
                    Katılımcı
                  </p>
                </div>
                <div className="bg-forest-900/50 rounded-2xl p-6 text-center">
                  <p className="font-heading text-4xl text-cream mb-2">6</p>
                  <p className="font-body text-cream-light/60 text-sm">
                    Hipotez
                  </p>
                </div>
                <div className="bg-forest-900/50 rounded-2xl p-6 text-center">
                  <p className="font-heading text-4xl text-cream mb-2">0.87</p>
                  <p className="font-body text-cream-light/60 text-sm">
                    Cronbach α
                  </p>
                </div>
                <div className="bg-forest-900/50 rounded-2xl p-6 text-center">
                  <p className="font-heading text-4xl text-cream mb-2">2024</p>
                  <p className="font-body text-cream-light/60 text-sm">
                    Araştırma Yılı
                  </p>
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
            <h2 className="font-heading text-2xl md:text-3xl text-cream mb-4">
              Metodoloji
            </h2>
            <p className="font-body text-cream-light/70 max-w-xl mx-auto">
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
                  <span className="font-heading text-2xl text-cream">
                    {item.step}
                  </span>
                </div>
                <div>
                  <h3 className="font-heading text-xl text-cream mb-2">
                    {item.title}
                  </h3>
                  <p className="font-body text-cream-light/70">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-12 px-6">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-heading text-2xl md:text-3xl text-cream mb-4">
              Araştırma Ekibi
            </h2>
            <p className="font-body text-cream-light/70 max-w-xl mx-auto">
              Projede görev alan ekip üyeleri
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {teamMembers.map((member, index) => (
              <div
                key={member.name}
                className="bg-forest-800/50 backdrop-blur-sm border border-cream/10 rounded-2xl p-6 text-center hover:bg-forest-800/70 transition-all animate-fade-in"
                style={{ animationDelay: `${0.1 * index}s` }}
              >
                <div className="w-20 h-20 rounded-full bg-cream/10 flex items-center justify-center mx-auto mb-4">
                  <span className="text-4xl">{member.avatar}</span>
                </div>
                <h3 className="font-heading text-lg text-cream mb-1">
                  {member.name}
                </h3>
                <p className="font-body text-cream-light/80 text-sm mb-1">
                  {member.role}
                </p>
                <p className="font-body text-cream-light/60 text-xs">
                  {member.department}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tools & Technologies */}
      <section className="py-12 px-6">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-heading text-2xl md:text-3xl text-cream mb-4">
              Kullanılan Teknolojiler
            </h2>
            <p className="font-body text-cream-light/70 max-w-xl mx-auto">
              Araştırma ve dashboard geliştirmede kullanılan araçlar
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {tools.map((tool, index) => (
              <div
                key={tool.name}
                className="bg-forest-800/50 backdrop-blur-sm border border-cream/10 rounded-xl p-4 text-center hover:bg-forest-800/70 transition-all animate-fade-in"
                style={{ animationDelay: `${0.05 * index}s` }}
              >
                <span className="text-3xl mb-2 block">{tool.icon}</span>
                <p className="font-heading text-sm text-cream mb-1">
                  {tool.name}
                </p>
                <p className="font-body text-cream-light/60 text-xs">
                  {tool.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-6">
        <div className="container mx-auto">
          <div className="bg-forest-800/30 border border-cream/10 rounded-3xl p-8 md:p-12 text-center">
            <h2 className="font-heading text-2xl md:text-3xl text-cream mb-4">
              Araştırma Sonuçlarını İnceleyin
            </h2>
            <p className="font-body text-cream-light/70 mb-8 max-w-xl mx-auto">
              Hipotez testleri ve istatistiksel analiz sonuçlarını detaylı
              olarak incelemek için sonuçlar sayfasını ziyaret edebilirsiniz.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link to="/hypotheses" className="btn-outline">
                Hipotezler
              </Link>
              <Link to="/results" className="btn-primary">
                Sonuçlar
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
