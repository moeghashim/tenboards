import { MobileNavigation } from "./-components/mobile-navigation";
import "./-components/sidebar/shell-sidebar.css";

import { type CSSProperties, useEffect } from "react";

import { createFileRoute, Outlet, useRouter } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";

import { cn } from "cn";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAppRoute } from "@/lib/auth/app-route";
import { seedAuthStateCache } from "@/lib/auth/state-cache";
import { useSessionRefresh } from "@/lib/auth/use-session-refresh";
import { getDashboardLayout } from "@/server/server-actions";

import { ShellHeader } from "./-components/header/shell-header";
import { AppSidebar } from "./-components/sidebar/app-sidebar";
import { loadProjectNavigation } from "./projects/-components/workspace-functions";

const getAccounts = createServerFn({ method: "GET" }).handler(async () => {
  const { requireSession } = await import("@/lib/auth/session.server");
  await requireSession();
  const { readAccounts } = await import("@/server/data/accounts");
  return readAccounts();
});

export const Route = createFileRoute("/(main)/dashboard")({
  beforeLoad: async ({ location, matches }) => {
    if (matches.at(-1)?.routeId === "/(main)/dashboard/$") return { app: null };
    return { app: await requireAppRoute({ location }) };
  },
  loader: async ({ context }) => {
    if (!context.app) return null;
    const { auth } = context.app;
    const authenticated = auth.mode === "auth" && auth.user !== null;
    const [layout, accounts, navigation] = await Promise.all([
      getDashboardLayout(),
      authenticated ? Promise.resolve(null) : getAccounts(),
      loadProjectNavigation(),
    ]);
    const identity =
      auth.mode === "auth" && auth.user
        ? { mode: "auth" as const, user: auth.user }
        : { mode: "demo" as const, accounts: accounts ?? [] };
    return { ...layout, identity, navigation };
  },
  component: DashboardLayout,
});

function DashboardLayout() {
  const router = useRouter();
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const previous = router.options.defaultViewTransition;
    const sync = () => {
      router.options.defaultViewTransition = !media.matches && typeof document.startViewTransition === "function";
    };
    sync();
    media.addEventListener("change", sync);
    return () => {
      media.removeEventListener("change", sync);
      router.options.defaultViewTransition = previous;
    };
  }, [router]);
  const data = Route.useLoaderData();
  const { app } = Route.useRouteContext();
  useEffect(() => {
    if (app?.auth) seedAuthStateCache(app.auth);
  }, [app?.auth]);
  useSessionRefresh(data?.identity.mode === "auth");
  if (!data) return <Outlet />;
  const { defaultOpen, variant, collapsible, identity } = data;

  return (
    <SidebarProvider
      className="tenboards-shell"
      defaultOpen={defaultOpen}
      style={
        {
          "--sidebar-width": "18rem",
          "--sidebar-width-icon": "4.5rem",
        } as CSSProperties
      }
    >
      <AppSidebar
        navigation={data.navigation}
        authenticated={identity.mode === "auth"}
        variant={variant}
        collapsible={collapsible}
      />
      <SidebarInset
        className={cn(
          "[html[data-content-layout=centered]_&>*]:mx-auto",
          "[html[data-content-layout=centered]_&>*]:w-full",
          "[html[data-content-layout=centered]_&>*]:max-w-screen-2xl",
          "peer-data-[variant=inset]:border",
          "[--dashboard-header-height:var(--shell-header-height)]",
          "min-w-0 overflow-x-clip",
        )}
      >
        <ShellHeader identity={identity} />
        {/* Pages can set data-content-padding="false" to render full-bleed app layouts. */}
        <div
          data-route-content
          className="min-h-0 min-w-0 flex-1 overflow-x-hidden p-4 has-data-[content-padding=false]:p-0 md:p-6 md:has-data-[content-padding=false]:p-0"
        >
          <Outlet />
        </div>
      </SidebarInset>
      <MobileNavigation />
    </SidebarProvider>
  );
}
