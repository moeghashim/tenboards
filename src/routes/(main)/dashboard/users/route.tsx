import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";

import { TablePending } from "@/components/blocks";

import { Users } from "./-components/users";

const loadUsers = createServerFn({ method: "GET" }).handler(async () => {
  const { requireSession } = await import("@/lib/auth/session.server");
  await requireSession();
  const { readUsers } = await import("@/server/data/users");
  return readUsers();
});

export const Route = createFileRoute("/(main)/dashboard/users")({
  pendingComponent: TablePending,
  pendingMs: 180,
  pendingMinMs: 150,
  loader: () => loadUsers(),
  component: Page,
});

function Page() {
  const users = Route.useLoaderData();
  return <Users users={users} />;
}
