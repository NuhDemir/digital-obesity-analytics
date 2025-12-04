import React from "react";
import { Filter, CheckCircle2, XCircle } from "lucide-react";
import { Card, CardContent } from "../ui/card";
import { Badge } from "../ui/badge";

/**
 * Veri kalitesi banner bileşeni
 */
export function DataQualityBanner({ valid, filtered }) {
  return (
    <Card className="bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-950/30 dark:to-purple-950/30 border-violet-200 dark:border-violet-800">
      <CardContent className="p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter className="h-5 w-5 text-violet-600 dark:text-violet-400" />
            <span className="font-medium">Veri Kalitesi</span>
          </div>
          <Badge variant="success" className="flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3" />
            {valid} Geçerli
          </Badge>
          <Badge variant="destructive" className="flex items-center gap-1">
            <XCircle className="h-3 w-3" />
            {filtered} Filtrelendi
          </Badge>
          <div className="flex-1" />
          <p className="text-sm text-muted-foreground">
            Dikkat kontrolü başarısız yanıtlar otomatik filtrelendi
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export default DataQualityBanner;
