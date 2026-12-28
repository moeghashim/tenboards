import { createServerFn } from "@tanstack/react-start";

import { projectIndexSearch } from "./project-index-search";

export const loadWorkspaceHome = createServerFn({ method: "GET" }).handler(async () => {
  const { requireSession } = await import("@/lib/auth/session.server");
  await requireSession();
  const { readWorkspaceHome } = await import("@/server/data/projects");
  const { requestReference } = await import("@/server/request-reference.server");
  return readWorkspaceHome({ renderedAt: requestReference() });
});
export const loadProjectsIndex = createServerFn({ method: "GET" })
  .validator((data: unknown) => data)
  .handler(async ({ data }) => {
    const { requireSession } = await import("@/lib/auth/session.server");
    await requireSession();
    const input = projectIndexSearch.parse(data ?? {});
    const { readProjects } = await import("@/server/data/projects");
    const { requestReference } = await import("@/server/request-reference.server");
    const projects = await readProjects({ renderedAt: requestReference() });
    return {
      total: projects.length,
      projects: projects.filter(
        (p) =>
          (!input.status || p.status === input.status) &&
          `${p.name} ${p.description}`.toLowerCase().includes(input.query.toLowerCase()),
      ),
    };
  });

export const loadProjectNavigation = createServerFn({ method: "GET" }).handler(async () => {
  const { requireSession } = await import("@/lib/auth/session.server");
  await requireSession();
  const { readProjectNavigation, readRecentActivity } = await import("@/server/data/projects");
  const { readUnreadCounts } = await import("@/server/data/unread");
  const { requestReference } = await import("@/server/request-reference.server");
  const { relativeDueDate } = await import("./project-search");

  const [projectsResult, unread, notifications] = await Promise.all([
    readProjectNavigation()
      .then((projects) => ({ projects, error: false }))
      .catch(() => ({ projects: [], error: true })),
    readUnreadCounts().catch((error) => {
      console.error("Failed to load unread counts:", error);
      return { email: null, chat: null };
    }),
    readRecentActivity({ renderedAt: requestReference(), limit: 5 })
      .then(({ sampleDate, items }) =>
        items.map((item) => ({
          id: item.id,
          projectId: item.projectId,
          projectName: item.projectName,
          detail: item.detail,
          occurredAt: item.occurredAt,
          relativeDate: relativeDueDate(item.occurredAt.slice(0, 10), sampleDate),
        })),
      )
      .catch((error) => {
        console.error("Failed to load recent activity:", error);
        return [];
      }),
  ]);

  return { ...projectsResult, unread, notifications };
});
