import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";

import { DashboardPending } from "@/components/blocks";

import { DataProvider } from "./-components/data-context";
import { KpiCards } from "./-components/kpi-cards";
import { OpportunitiesSection } from "./-components/opportunities-section";
import { PipelineActivity } from "./-components/pipeline-activity";
import { TaskReminders } from "./-components/task-reminders";

const loadData = createServerFn({ method: "GET" }).handler(async () => {
  const { requireSession } = await import("@/lib/auth/session.server");
  await requireSession();
  const { requestReference } = await import("@/server/request-reference.server");
  const { readCrm } = await import("@/server/data/crm");
  const { metricHistory } = await import("@/server/db/fixtures/metric-history.server");
  const renderedAt = requestReference();
  const data = await readCrm({ renderedAt: renderedAt });
  return { ...data, renderedAt, history: metricHistory(renderedAt, [0, -2, 3, 4]) };
});

export const Route = createFileRoute("/(main)/dashboard/crm")({
  pendingComponent: DashboardPending,
  pendingMs: 180,
  pendingMinMs: 150,
  loader: () => loadData(),
  component: Page,
});

function PageContent() {
  return (
    <div className="flex min-w-0 flex-col gap-4 md:gap-6">
      <KpiCards />
      <PipelineActivity />
      <TaskReminders />
      <OpportunitiesSection />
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
