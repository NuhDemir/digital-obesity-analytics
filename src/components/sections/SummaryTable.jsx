import React from "react";
import { TrendingUp, Smartphone, BookOpen, Moon, Clock } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../ui/card";

/**
 * Özet istatistikler tablosu
 */
export function SummaryTable({
  avgDigitalObesity,
  avgProcrastination,
  avgSleepQuality,
  avgScreenTime,
  minMax,
}) {
  const rows = [
    {
      icon: Smartphone,
      iconColor: "text-violet-500",
      label: "Dijital Obezite Skoru",
      avg: avgDigitalObesity,
      min: minMax.digitalObesity.min,
      max: minMax.digitalObesity.max,
    },
    {
      icon: BookOpen,
      iconColor: "text-amber-500",
      label: "Akademik Erteleme Skoru",
      avg: avgProcrastination,
      min: minMax.procrastination.min,
      max: minMax.procrastination.max,
    },
    {
      icon: Moon,
      iconColor: "text-indigo-500",
      label: "Uyku Kalitesi (PSQI)",
      avg: avgSleepQuality,
      min: minMax.sleepQuality.min,
      max: minMax.sleepQuality.max,
    },
    {
      icon: Clock,
      iconColor: "text-emerald-500",
      label: "Ekran Süresi (Saat)",
      avg: avgScreenTime,
      min: minMax.screenTime.min,
      max: minMax.screenTime.max,
    },
  ];

  return (
    <Card className="animate-fadeIn" style={{ animationDelay: "0.4s" }}>
      <CardHeader>
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          <CardTitle>Özet İstatistikler</CardTitle>
        </div>
        <CardDescription>Tüm ölçeklerin temel istatistikleri</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-4 font-semibold text-muted-foreground">
                  Metrik
                </th>
                <th className="text-center py-3 px-4 font-semibold text-muted-foreground">
                  Ortalama
                </th>
                <th className="text-center py-3 px-4 font-semibold text-muted-foreground">
                  Min
                </th>
                <th className="text-center py-3 px-4 font-semibold text-muted-foreground">
                  Max
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map((row, index) => (
                <tr key={index} className="hover:bg-muted/50 transition-colors">
                  <td className="py-3 px-4 flex items-center gap-2">
                    <row.icon className={`h-4 w-4 ${row.iconColor}`} />
                    <span>{row.label}</span>
                  </td>
                  <td className="text-center py-3 px-4 font-medium">
                    {row.avg}
                  </td>
                  <td className="text-center py-3 px-4 text-emerald-600 dark:text-emerald-400">
                    {row.min}
                  </td>
                  <td className="text-center py-3 px-4 text-red-600 dark:text-red-400">
                    {row.max}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

export default SummaryTable;
