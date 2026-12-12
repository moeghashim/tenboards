import { getRouteApi } from "@tanstack/react-router";

import { TrendingDown, TrendingUp } from "lucide-react";

import { StatCard } from "@/components/blocks";
import { Badge } from "@/components/ui/badge";

import { useDashboardData } from "./data-context";

export function OverviewKpis() {
  const { history } = getRouteApi("/(main)/dashboard/finance").useLoaderData();
  const metrics = useDashboardData().overviewKpisMetrics;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {metrics.map((metric, index) => (
        <StatCard
          emphasis={index === 0 ? "hero" : undefined}
          sparkline={history[index]}
          comparison={metric.help}
          key={metric.label}
          label={metric.label}
          value={metric.value}
          trend={
            <Badge className={metric.positive ? "bg-success-surface text-success" : "bg-danger-surface text-danger"}>
              {metric.trend.startsWith("+") ? <TrendingUp /> : <TrendingDown />}
              {metric.trend}
            </Badge>
          }
        />
      ))}
    </div>
  );
}
