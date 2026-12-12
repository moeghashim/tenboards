import { getRouteApi } from "@tanstack/react-router";

import { StatCard } from "@/components/blocks";

import { useDashboardData } from "./data-context";

export function SummaryCards() {
  const { history } = getRouteApi("/(main)/dashboard/productivity").useLoaderData();
  const summaryCards = useDashboardData().summaryCards;
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {summaryCards.map((item, index) => (
        <StatCard
          emphasis={index === 0 ? "hero" : undefined}
          sparkline={history[index]}
          comparison="vs previous period"
          key={item.label}
          {...item}
          density="compact"
        />
      ))}
    </div>
  );
}
