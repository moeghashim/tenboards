import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";

import { TablePending } from "@/components/blocks";

import { DataProvider } from "./-components/data-context";
import { Logistics } from "./-components/logistics";

// Import this stylesheet in any page or component that renders country flag classes.
import "@/styles/flag-icons/flags.css";

const loadData = createServerFn({ method: "GET" }).handler(async () => {
  const { requireSession } = await import("@/lib/auth/session.server");
  await requireSession();
  const { readLogistics } = await import("@/server/data/logistics");
  return readLogistics();
});
export const Route = createFileRoute("/(main)/dashboard/logistics")({
  pendingComponent: TablePending,
  pendingMs: 180,
  pendingMinMs: 150,
  loader: () => loadData(),
  component: Page,
});

function Page() {
  return (
    <DataProvider data={Route.useLoaderData()}>
      <PageContent />
    </DataProvider>
  );
}
function PageContent() {
  return <Logistics />;
}
