import React from "react";
import { PieChart as PieChartIcon, BarChart3 } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../ui/card";
import { Badge } from "../ui/badge";
import PieChart from "../charts/PieChart";

/**
 * Grafik kartları bölümü
 */
export function ChartsSection({ data, genderCounts }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card className="animate-fadeIn">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <PieChartIcon className="h-5 w-5 text-primary" />
              <CardTitle>Cinsiyete Göre Dijital Obezite</CardTitle>
            </div>
            <Badge variant="secondary">
              {Object.keys(genderCounts).length} kategori
            </Badge>
          </div>
          <CardDescription>
            Toplam dijital obezite skorunun cinsiyete göre dağılımı
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <PieChart
              data={data}
              valueKey="total_dijital_obezite"
              categoryKey="cinsiyet_label"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="animate-fadeIn" style={{ animationDelay: "0.1s" }}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              <CardTitle>Cinsiyete Göre Akademik Erteleme</CardTitle>
            </div>
            <Badge variant="secondary">Ortalama</Badge>
          </div>
          <CardDescription>
            Toplam akademik erteleme skorunun cinsiyete göre dağılımı
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <PieChart
              data={data}
              valueKey="total_akademik_erteleme"
              categoryKey="cinsiyet_label"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default ChartsSection;
