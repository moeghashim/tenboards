import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";

import { TablePending } from "@/components/blocks";

import { Roles } from "./-components/roles";

const loadRoles = createServerFn({ method: "GET" }).handler(async () => {
  const { requireSession } = await import("@/lib/auth/session.server");
  await requireSession();
  const { readRoles } = await import("@/server/data/roles");
  return readRoles();
});

export const Route = createFileRoute("/(main)/dashboard/roles")({
  pendingComponent: TablePending,
  pendingMs: 180,
  pendingMinMs: 150,
  loader: () => loadRoles(),
  component: Page,
});

function Page() {
  const roles = Route.useLoaderData();
  return <Roles roles={roles} />;
}
