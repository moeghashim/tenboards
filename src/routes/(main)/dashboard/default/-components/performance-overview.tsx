import { useState } from "react";

import { getRouteApi } from "@tanstack/react-router";

import { format, parseISO } from "date-fns";

import {
  chartAxis,
  chartCursor,
  chartGrid,
  DashboardChart,
  DashboardLegend,
  DashboardTooltip,
  type Granularity,
  GranularityControl,
  SectionHeader,
  seriesConfig,
  useChartMotion,
} from "@/components/blocks";
import { Area, CartesianGrid, ComposedChart, Line, XAxis, YAxis } from "@/components/blocks/charts";
import { Button } from "@/components/ui/button";
// biome-ignore lint/style/noRestrictedImports: Existing specialized card layout preserves its density/size semantics; DashboardCard migration needs separate visual review.
import { Card, CardContent } from "@/components/ui/card";
import { ChartLegend, ChartTooltip } from "@/components/ui/chart";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";

import { ChartControls } from "../../-components/mobile-controls";
import { useDashboardData } from "./data-context";

const chartConfig = seriesConfig({
  newCustomers: "New Customers",
  activeAccounts: "Active Accounts",
  returningUsers: "Returning Users",
});

export function PerformanceOverview() {
  const data = useDashboardData();
  const { shares } = getRouteApi("/(main)/dashboard/default").useLoaderData();
  const [segment, setSegment] = useState("all");
  const [unit, setUnit] = useState<Granularity>("week");
  const [showReport, setShowReport] = useState(false);
  const buckets = new Map<string, typeof data.projection.performance>();
  for (const [i, raw] of data.projection.performance.entries()) {
    const point = { ...raw };
    if (segment !== "all" && shares[i] !== undefined) {
      for (const key of Object.keys(chartConfig) as (keyof typeof chartConfig)[]) {
        const paid = Math.round(raw[key] * shares[i]);
        point[key] = segment === "paid" ? paid : raw[key] - paid;
      }
    }
    const day = new Date(point.date);
    if (unit === "week") day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7));
    if (unit === "month") day.setUTCDate(1);
    const key = day.toISOString().slice(0, 10);
    const group = buckets.get(key) ?? [];
    group.push(point);
    buckets.set(key, group);
  }
  const chartData = [...buckets].map(([date, group]) => {
    const mean = (key: keyof typeof chartConfig) =>
      Math.round(group.reduce((sum, row) => sum + row[key], 0) / group.length);
    return {
      date,
      newCustomers: mean("newCustomers"),
      activeAccounts: mean("activeAccounts"),
      returningUsers: mean("returningUsers"),
    };
  });

  const motion = useChartMotion();
  return (
    <Card id="activity" className="@container/card">
      <SectionHeader
        title="Customer Activity"
        description="Daily averages · last 3 months. Each series is indexed to its first period (100)."
        actions={
          <ChartControls label={`${unit} · ${segment === "all" ? "All segments" : segment}`}>
            {shares.length > 0 && (
              <NativeSelect aria-label="Segment" value={segment} onChange={(e) => setSegment(e.target.value)}>
                <NativeSelectOption value="all">All segments</NativeSelectOption>
                <NativeSelectOption value="paid">Paid</NativeSelectOption>
                <NativeSelectOption value="organic">Organic</NativeSelectOption>
              </NativeSelect>
            )}
            <GranularityControl value={unit} onChange={setUnit} />
            <Button variant="outline" size="sm" aria-expanded={showReport} onClick={() => setShowReport(!showReport)}>
              {showReport ? "Hide report" : "View report"}
            </Button>
          </ChartControls>
        }
      />
      <CardContent>
        {showReport && (
          <div className="mb-3 max-h-64 overflow-auto">
            <table className="w-full text-right text-sm">
              <caption>Daily averages in original units</caption>
              <thead>
                <tr>
                  <th>Start</th>
                  {Object.values(chartConfig).map((s) => (
                    <th key={s.label}>{s.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {chartData.map((r) => (
                  <tr key={r.date}>
                    <td>{r.date}</td>
                    <td>{r.newCustomers}</td>
                    <td>{r.activeAccounts}</td>
                    <td>{r.returningUsers}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <DashboardChart config={chartConfig} aria-label="Customer activity index">
          <ComposedChart
            data={chartData.map((r) => ({
              date: r.date,
              ...Object.fromEntries(
                (Object.keys(chartConfig) as (keyof typeof chartConfig)[]).map((key) => [
                  key,
                  Math.round((100 * r[key]) / (chartData[0][key] || 1)),
                ]),
              ),
            }))}
            margin={{ top: 0 }}
          >
            <defs>
              <linearGradient id="fillNewCustomers" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-newCustomers)" stopOpacity={0.08} />
                <stop offset="95%" stopColor="var(--color-newCustomers)" stopOpacity={0.04} />
              </linearGradient>
            </defs>
            <CartesianGrid {...chartGrid} />

            <YAxis {...chartAxis} domain={["auto", "auto"]} width={38} tickCount={5} />
            <XAxis
              dataKey="date"
              {...chartAxis}
              minTickGap={48}
              tickFormatter={(value) =>
                parseISO(value).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })
              }
            />

            <ChartTooltip
              {...motion}
              cursor={chartCursor}
              content={
                <DashboardTooltip
                  className="w-50"
                  indicator="line"
                  labelFormatter={(value) => format(parseISO(value), "d MMMM yyyy")}
                />
              }
            />
            <ChartLegend
              itemSorter={null}
              verticalAlign="top"
              content={<DashboardLegend config={chartConfig} className="mb-2" />}
            />

            <Area
              {...motion}
              dataKey="newCustomers"
              type="monotone"
              fill="url(#fillNewCustomers)"
              stroke="var(--color-newCustomers)"
              strokeWidth={2}
              dot={false}
              baseValue="dataMin"
              fillOpacity={1}
            />
            <Line
              {...motion}
              dataKey="activeAccounts"
              type="monotone"
              stroke="var(--color-activeAccounts)"
              strokeWidth={2}
              strokeDasharray={chartConfig.activeAccounts.strokeDasharray}
              dot={false}
            />
            <Line
              {...motion}
              dataKey="returningUsers"
              type="monotone"
              stroke="var(--color-returningUsers)"
              strokeWidth={2}
              strokeDasharray={chartConfig.returningUsers.strokeDasharray}
              dot={false}
            />
          </ComposedChart>
        </DashboardChart>
      </CardContent>
    </Card>
  );
}
