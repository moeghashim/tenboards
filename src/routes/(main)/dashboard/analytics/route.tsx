import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";

import { DashboardPending } from "@/components/blocks";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { AnalyticsKpiStrip } from "./-components/analytics-kpi-strip";
import { AnalyticsToolbar } from "./-components/analytics-toolbar";
import { DataProvider, useDashboardData } from "./-components/data-context";
import { RealtimeVisitors } from "./-components/realtime-visitors";
import { TopPages } from "./-components/top-pages";
import { TopTrafficSources } from "./-components/top-traffic-sources";
import { TrafficQuality } from "./-components/traffic-quality";

// Import this stylesheet in any page or component that renders country flag classes.
import "@/styles/flag-icons/flags.css";

const loadData = createServerFn({ method: "GET" }).handler(async () => {
  const { requireSession } = await import("@/lib/auth/session.server");
  await requireSession();
  const { requestReference } = await import("@/server/request-reference.server");
  const { readAnalytics } = await import("@/server/data/analytics");
  const { metricHistory } = await import("@/server/db/fixtures/metric-history.server");
  const renderedAt = requestReference();
  const data = await readAnalytics({ renderedAt: renderedAt });
  return { ...data, renderedAt, history: metricHistory(renderedAt, [0, 2, -3, 4, -2]) };
});

export const Route = createFileRoute("/(main)/dashboard/analytics")({
  pendingComponent: DashboardPending,
  pendingMs: 180,
  pendingMinMs: 150,
  loader: () => loadData(),
  component: Page,
});

function PageContent() {
  const summary = useDashboardData().pageSummary[0];

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="space-y-1">
        <h1 className="text-3xl tracking-tight">{summary.value1}</h1>
        <p className="text-muted-foreground text-sm">
          Monitor traffic, engagement, and conversion performance in one view.
        </p>
      </div>

      <Tabs defaultValue="overview" className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList className="max-w-full flex-wrap justify-start gap-1 group-data-horizontal/tabs:h-auto [&_[role=tab]]:h-7">
            <TabsTrigger className="text-muted-foreground" value="overview">
              Overview
            </TabsTrigger>
            <TabsTrigger className="text-muted-foreground" value="audience">
              Audience
            </TabsTrigger>
            <TabsTrigger className="text-muted-foreground" value="acquisition">
              Acquisition
            </TabsTrigger>
            <TabsTrigger className="text-muted-foreground" value="engagement">
              Engagement
            </TabsTrigger>
            <TabsTrigger className="text-muted-foreground" value="conversions">
              Conversions
            </TabsTrigger>
          </TabsList>

          <AnalyticsToolbar />
        </div>

        <TabsContent value="overview" className="flex min-w-0 flex-col gap-4">
          <AnalyticsKpiStrip />

          <div className="grid grid-cols-1 items-stretch gap-4 xl:grid-cols-12">
            <div className="xl:col-span-7">
              <TrafficQuality />
            </div>
            <div className="xl:col-span-5">
              <RealtimeVisitors />
            </div>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-4 xl:grid-cols-12">
            <div className="xl:col-span-7">
              <TopPages />
            </div>
            <div className="xl:col-span-5 xl:col-start-8">
              <TopTrafficSources />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="audience">
          <div className="border-border text-muted-foreground flex h-64 items-center justify-center rounded-xl border border-dashed">
            Audience view coming soon.
          </div>
        </TabsContent>

        <TabsContent value="acquisition">
          <div className="border-border text-muted-foreground flex h-64 items-center justify-center rounded-xl border border-dashed">
            Acquisition view coming soon.
          </div>
        </TabsContent>

        <TabsContent value="engagement">
          <div className="border-border text-muted-foreground flex h-64 items-center justify-center rounded-xl border border-dashed">
            Engagement view coming soon.
          </div>
        </TabsContent>

        <TabsContent value="conversions">
          <div className="border-border text-muted-foreground flex h-64 items-center justify-center rounded-xl border border-dashed">
            Conversions view coming soon.
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Page() {
  const data = Route.useLoaderData();
  return (
    <DataProvider data={data}>
      <PageContent />
    </DataProvider>
  );
}
