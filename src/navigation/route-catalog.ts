import { primaryOrder, sidebarItems } from "./sidebar/sidebar-items.ts";

// Explicit coverage contract. Compare against generated metadata on every capture run.
// Dynamic project routes use concrete capture paths and guarded palette destinations.
export const captureRoutes = [
  { route: "/dashboard/kit/", path: "/dashboard/kit", ready: "Blocks kit" },
  { route: "/dashboard/assistant", path: "/dashboard/assistant", ready: "What would you like to explore?" },
  { route: "/dashboard/home/", path: "/dashboard/home", ready: "My tasks" },
  { route: "/dashboard/projects/", path: "/dashboard/projects", ready: "Projects" },
  {
    route: "/dashboard/projects/$projectId/overview",
    path: "/dashboard/projects/sample-operations/overview",
    ready: "Operations rollout",
  },
  {
    route: "/dashboard/projects/$projectId/timeline",
    path: "/dashboard/projects/sample-operations/timeline",
    ready: "Operations rollout",
  },
  {
    route: "/dashboard/projects/$projectId/files",
    path: "/dashboard/projects/sample-operations/files",
    ready: "Operations rollout",
  },

  {
    route: "/dashboard/projects/$projectId/board",
    path: "/dashboard/projects/sample-operations/board",
    ready: "Operations rollout",
  },
  {
    route: "/dashboard/projects/$projectId/list",
    path: "/dashboard/projects/sample-operations/list",
    ready: "Operations rollout",
  },
  {
    route: "/chat",
    path: "/chat",
  },
  {
    route: "/dashboard",
    path: "/dashboard",
    ready: "Total Revenue",
  },
  {
    route: "/mail",
    path: "/mail",
  },
  {
    route: "/unauthorized",
    path: "/unauthorized",
  },
  {
    route: "/",
    path: "/",
    ready: "An agent-ready foundation for your next dashboard.",
  },
  {
    route: "/auth/v2",
    path: "/auth/v2",
  },
  {
    route: "/dashboard/academy",
    path: "/dashboard/academy",
  },
  {
    route: "/dashboard/analytics",
    path: "/dashboard/analytics",
  },
  {
    route: "/dashboard/chat",
    path: "/dashboard/chat",
  },
  {
    route: "/dashboard/coming-soon",
    path: "/dashboard/coming-soon",
  },
  {
    route: "/dashboard/crm",
    path: "/dashboard/crm",
  },
  {
    route: "/dashboard/default",
    path: "/dashboard/default",
    ready: "Total Revenue",
  },
  {
    route: "/dashboard/ecommerce",
    path: "/dashboard/ecommerce",
  },
  {
    route: "/dashboard/finance",
    path: "/dashboard/finance",
  },
  {
    route: "/dashboard/infrastructure",
    path: "/dashboard/infrastructure",
  },
  {
    route: "/dashboard/invoice",
    path: "/dashboard/invoice",
  },
  {
    route: "/dashboard/logistics",
    path: "/dashboard/logistics",
  },
  {
    route: "/dashboard/mail",
    path: "/dashboard/mail",
  },
  {
    route: "/dashboard/patient-monitoring",
    path: "/dashboard/patient-monitoring",
  },
  {
    route: "/dashboard/productivity",
    path: "/dashboard/productivity",
  },
  {
    route: "/dashboard/products",
    path: "/dashboard/products",
  },
  {
    route: "/dashboard/profile",
    path: "/dashboard/profile",
  },
  {
    route: "/dashboard/roles",
    path: "/dashboard/roles",
  },
  {
    route: "/dashboard/users",
    path: "/dashboard/users",
  },
  {
    route: "/dashboard/$",
    path: "/dashboard/capture-not-found",
  },
  {
    route: "/dashboard/",
    path: "/dashboard/",
    ready: "Total Revenue",
  },
  {
    route: "/auth/v2/login",
    path: "/auth/v2/login",
  },
  {
    route: "/auth/v2/register",
    path: "/auth/v2/register",
  },
] as const satisfies readonly { route: string; path: string; ready?: string; status?: number }[];

const navRoutes = sidebarItems.flatMap((group) =>
  group.items.flatMap((item) =>
    (item.subItems ?? [item]).map((link) => ({
      ...link,
      group: primaryOrder.includes(item.id) ? "Workspace" : (group.label ?? "More"),
      icon: link.icon ?? item.icon,
    })),
  ),
);
const extraLabels: Record<string, string> = {
  "/": "Home redirect",
  "/dashboard": "Dashboard redirect",
  "/dashboard/": "Dashboard index",
  "/auth/v2": "Authentication layout",
  "/chat": "Standalone Chat",
  "/mail": "Standalone Mail",
  "/unauthorized": "Unauthorized",
  "/dashboard/$": "Page not found",
  "/dashboard/coming-soon": "Coming soon",
  "/dashboard/home/": "Home",
  "/dashboard/projects/": "Projects",
};

export const routeCatalog = captureRoutes
  .filter((entry) => !entry.route.includes("$projectId"))
  .map((entry) => {
    const nav = navRoutes.find((item) => item.url === entry.route.replace(/\/$/, ""));
    return {
      ...entry,
      shellTitle: ["/dashboard/default", "/dashboard/crm"].includes(entry.path),
      label: extraLabels[entry.route] ?? nav?.title ?? entry.route,
      group: nav?.group ?? "Other screens",
      icon: nav?.icon,
    };
  });

// Fallback for pending/error project loaders; successful headers use the guarded project name.
export function projectRouteTitle(path: string) {
  const match = path.match(/^\/dashboard\/projects\/[^/]+(?:\/(overview|board|list|timeline|files))?\/?$/);
  if (!match) return undefined;
  return match[1] ? `Project · ${match[1][0].toUpperCase()}${match[1].slice(1)}` : "Project";
}
