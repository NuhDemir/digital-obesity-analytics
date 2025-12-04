import React from "react";
import { TrendingUp } from "lucide-react";
import { Card, CardContent } from "../ui/card";
import { cn } from "../../lib/utils";
import { STAT_VARIANTS } from "../../constants";

/**
 * İstatistik kartı bileşeni
 */
export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  variant = "default",
}) {
  const variantStyles = STAT_VARIANTS[variant] || STAT_VARIANTS.default;

  return (
    <Card
      className={cn("stat-card bg-gradient-to-br border", variantStyles.card)}
    >
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-3xl font-bold tracking-tight">{value}</p>
            {subtitle && (
              <p className="text-xs text-muted-foreground">{subtitle}</p>
            )}
            {trend && (
              <div className="flex items-center gap-1 text-xs">
                <TrendingUp className="h-3 w-3 text-emerald-500" />
                <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                  {trend}
                </span>
              </div>
            )}
          </div>
          <div className={cn("p-3 rounded-xl", variantStyles.icon)}>
            <Icon className="h-6 w-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default StatCard;
