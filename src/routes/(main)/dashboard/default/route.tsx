import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";

import { DashboardPending } from "@/components/blocks";
import { Button } from "@/components/ui/button";

import { PageActions } from "../-components/header/page-actions";
import { DataProvider } from "./-components/data-context";
import { MetricCards } from "./-components/metric-cards";
import { PerformanceOverview } from "./-components/performance-overview";
import { SubscriberOverview } from "./-components/subscriber-overview";

const loadData = createServerFn({ method: "GET" }).handler(async () => {
  const { requireSession } = await import("@/lib/auth/session.server");
  await requireSession();
  const { requestReference } = await import("@/server/request-reference.server");
  const { readDefault } = await import("@/server/data/default");
  const { metricHistory } = await import("@/server/db/fixtures/metric-history.server");
  const renderedAt = requestReference();
  const data = await readDefault({ renderedAt: renderedAt });
  const history = metricHistory(renderedAt, [0, 1, 2, 3]);
  const shares = history.length ? data.projection.performance.map((_, i) => 0.4 + 0.08 * Math.sin(i / 7)) : [];
  return { ...data, renderedAt, history, shares };
});

export const Route = createFileRoute("/(main)/dashboard/default")({
  pendingComponent: DashboardPending,
  pendingMs: 180,
  pendingMinMs: 150,
  loader: () => loadData(),
  component: Page,
});

function PageContent() {
  return (
    <div className="@container/main flex min-w-0 flex-col gap-4 md:gap-6">
      <PageActions>
        <Button
          variant="ghost"
          onClick={() => document.getElementById("activity")?.scrollIntoView({ block: "center" })}
        >
          Customer activity
        </Button>
      </PageActions>
      <MetricCards />
      <PerformanceOverview />
      <SubscriberOverview />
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
