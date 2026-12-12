import { getRouteApi } from "@tanstack/react-router";

import { TrendingDown, TrendingUp } from "lucide-react";

import { StatCard } from "@/components/blocks";
import { Badge } from "@/components/ui/badge";

import { useDashboardData } from "./data-context";

export function AnalyticsKpiStrip() {
  const { history } = getRouteApi("/(main)/dashboard/analytics").useLoaderData();
  const metrics = useDashboardData().analyticsKpiStripMetrics;

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
      {metrics.map((m, index) => (
        <StatCard
          emphasis={index === 0 ? "hero" : undefined}
          sparkline={history[index]}
          comparison={`From ${m.previous} · last 4 weeks`}
          key={m.label}
          density="compact"
          label={m.label}
          value={m.value}
          trend={
            <Badge className={m.positive ? "bg-success/10 text-success" : "bg-danger/10 text-danger"}>
              {m.positive ? <TrendingUp /> : <TrendingDown />}
              {m.trend}
            </Badge>
          }
        />
      ))}
    </div>
  );
}
