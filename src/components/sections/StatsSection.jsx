import React from "react";
import { Users, Smartphone, BookOpen, Clock } from "lucide-react";
import { StatCard } from "../cards";

/**
 * İstatistik kartları bölümü
 */
export function StatsSection({
  stats,
  avgDigitalObesity,
  avgProcrastination,
  avgScreenTime,
}) {
  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        title="Toplam Katılımcı"
        value={stats.total}
        subtitle={`${stats.valid} geçerli yanıt`}
        icon={Users}
        variant="default"
      />
      <StatCard
        title="Ort. Dijital Obezite"
        value={avgDigitalObesity}
        subtitle="Toplam skor ortalaması"
        icon={Smartphone}
        variant="warning"
      />
      <StatCard
        title="Ort. Akademik Erteleme"
        value={avgProcrastination}
        subtitle="Toplam skor ortalaması"
        icon={BookOpen}
        variant="danger"
      />
      <StatCard
        title="Ort. Ekran Süresi"
        value={`${avgScreenTime} sa`}
        subtitle="Günlük ortalama"
        icon={Clock}
        variant="success"
      />
    </section>
  );
}

export default StatsSection;
