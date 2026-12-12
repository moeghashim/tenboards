import { createServerFn } from "@tanstack/react-start";
export const searchData = createServerFn({ method: "GET" }).handler(async () => {
  const { requireSession } = await import("@/lib/auth/session.server");
  await requireSession();
  const { readUsers } = await import("@/server/data/users");
  const { readEcommerce } = await import("@/server/data/ecommerce");
  const { readProjects, readProjectTasks } = await import("@/server/data/projects");
  const [users, store, projects] = await Promise.all([readUsers(), readEcommerce(), readProjects()]);
  const tasks = await Promise.all(
    projects.map(
      async (project) =>
        (await readProjectTasks({ projectId: project.id }))?.items.map(({ id, title }) => ({
          id,
          title,
          projectId: project.id,
          project: project.name,
        })) ?? [],
    ),
  );
  return {
    users: users.map(({ name, email }) => ({ name, email })),
    customers: [...new Set(store.orders.map((o) => o.customer))],
    tasks: tasks.flat(),
  };
});
