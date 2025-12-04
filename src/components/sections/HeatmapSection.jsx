import React from "react";
import { Activity, BookOpen } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../ui/card";
import { Badge } from "../ui/badge";
import Heatmap from "../charts/Heatmap";

/**
 * Heatmap bölümü
 */
export function HeatmapSection({
  data,
  digitalObesityKeys,
  procrastinationKeys,
}) {
  return (
    <>
      <Card className="animate-fadeIn" style={{ animationDelay: "0.2s" }}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              <CardTitle>Dijital Obezite Maddeleri</CardTitle>
            </div>
            <Badge variant="outline">{digitalObesityKeys.length} madde</Badge>
          </div>
          <CardDescription>
            Her madde için yanıt dağılımını gösteren ısı haritası (İlk 12 madde)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Heatmap data={data} questionKeys={digitalObesityKeys.slice(0, 12)} />
        </CardContent>
      </Card>

      <Card className="animate-fadeIn" style={{ animationDelay: "0.3s" }}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              <CardTitle>Akademik Erteleme Maddeleri</CardTitle>
            </div>
            <Badge variant="outline">{procrastinationKeys.length} madde</Badge>
          </div>
          <CardDescription>
            Her madde için yanıt dağılımını gösteren ısı haritası
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Heatmap data={data} questionKeys={procrastinationKeys} />
        </CardContent>
      </Card>
    </>
  );
}

export default HeatmapSection;
