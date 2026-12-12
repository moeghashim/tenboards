import { type ComponentPropsWithRef, useEffect, useLayoutEffect, useRef, useState } from "react";

import { createLink, useRouterState } from "@tanstack/react-router";

import { cn } from "cn";

import { PageHeader } from "@/components/blocks";
import { SearchTrigger } from "@/components/navigation/search-trigger";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import type { DemoAccount } from "@/data/users";
import type { AuthState } from "@/lib/auth/types";
import { type ProjectNavigationData, projectLocation } from "@/navigation/project-destinations";
import { projectRouteTitle, routeCatalog } from "@/navigation/route-catalog";

import { AccountSwitcher } from "./account-switcher";
import { GitHubRepositoriesMenu } from "./github-repositories-menu";
import { LayoutControls } from "./layout-controls";
import { SignedInAccount } from "./signed-in-account";

// Ancestor crumbs remain navigable; only the final view is the current page.
const BreadcrumbLink = createLink((props: ComponentPropsWithRef<"a">) => <a {...props} aria-current={false} />);

type ShellIdentity = { mode: "demo"; accounts: DemoAccount[] } | { mode: "auth"; user: NonNullable<AuthState["user"]> };

export function ShellHeader({ identity }: { identity: ShellIdentity }) {
  const path = useRouterState({ select: (state) => state.location.pathname });
  const project = useRouterState({
    select: (state) =>
      state.matches.find((match) => match.routeId === "/(main)/dashboard/projects/$projectId")?.loaderData?.project,
  });
  const navigation = useRouterState({
    select: (s) =>
      (
        s.matches.find((m) => m.routeId === "/(main)/dashboard")?.loaderData as
          | { navigation?: ProjectNavigationData }
          | undefined
      )?.navigation,
  });
  const projectName =
    project?.name ?? navigation?.projects.find((p) => p.id === projectLocation(path)?.projectId)?.name;
  const view = path.split("/").filter(Boolean).at(-1) ?? "overview";
  const projectTitle = projectName ? `Projects / ${projectName} / ${view[0].toUpperCase() + view.slice(1)}` : undefined;
  const entry = routeCatalog.find((item) => item.path === path);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const sync = () => setScrolled(window.scrollY > 0);
    sync();
    window.addEventListener("scroll", sync);
    return () => window.removeEventListener("scroll", sync);
  }, []);
  const title = projectTitle ?? entry?.label ?? projectRouteTitle(path) ?? "Page not found";
  const { open, isMobile } = useSidebar();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const toggleHadFocus = useRef(false);

  useLayoutEffect(() => {
    const toggle = toggleRef.current;
    // Reopening off-canvas navigation or crossing the desktop breakpoint can
    // hide the focused opener. Hand focus to the sidebar's own control.
    if (!isMobile && toggleHadFocus.current && toggle && (open || !toggle.getClientRects().length)) {
      toggle
        .closest('[data-slot="sidebar-wrapper"]')
        ?.querySelector<HTMLButtonElement>('[data-slot="sidebar"] [data-slot="sidebar-trigger"]')
        ?.focus({ preventScroll: true });
      toggleHadFocus.current = false;
    }
  }, [open, isMobile]);

  return (
    <header
      data-scrolled={scrolled}
      className="bg-background data-[scrolled=true]:bg-card flex h-(--shell-header-height) shrink-0 items-center gap-3 border-b px-4 transition-colors data-[scrolled=false]:border-transparent md:px-6 [html[data-navbar-style=sticky]_&]:sticky [html[data-navbar-style=sticky]_&]:top-0 [html[data-navbar-style=sticky]_&]:z-20"
    >
      <SidebarTrigger
        ref={toggleRef}
        className={cn("shell-header-sidebar-trigger shrink-0", open && "md:hidden")}
        onFocus={() => {
          toggleHadFocus.current = true;
        }}
        onBlur={() => {
          if (toggleRef.current?.getClientRects().length) toggleHadFocus.current = false;
        }}
      />
      {project ? (
        <nav aria-label="Breadcrumb" className="min-w-0 flex-1 text-sm">
          <ol className="flex min-w-0 items-center gap-2">
            <li className="shrink-0">
              <BreadcrumbLink
                to="/dashboard/projects"
                search={{ query: "" }}
                className="text-muted-foreground hover:text-foreground hover:underline"
              >
                Projects
              </BreadcrumbLink>
            </li>
            <li aria-hidden="true" className="text-muted-foreground">
              /
            </li>
            <li className="min-w-0">
              <BreadcrumbLink
                to="/dashboard/projects/$projectId/overview"
                params={{ projectId: project.id }}
                className="text-muted-foreground hover:text-foreground block truncate hover:underline"
                title={project.name}
              >
                {project.name}
              </BreadcrumbLink>
            </li>
            <li aria-hidden="true" className="text-muted-foreground">
              /
            </li>
            <li className="shrink-0">
              <span aria-current="page" className="font-medium">
                {view[0].toUpperCase() + view.slice(1)}
              </span>
            </li>
          </ol>
        </nav>
      ) : (
        <div className="flex min-w-0 flex-1 items-center gap-2 text-sm">
          <span className="text-muted-foreground hidden shrink-0 sm:inline">{entry?.group ?? "Workspace"}</span>
          <span className="text-muted-foreground hidden sm:inline" aria-hidden="true">
            /
          </span>
          {entry?.shellTitle ? (
            <PageHeader title={title} className="shrink [&_h1]:truncate [&_h1]:text-base [&_h1]:font-semibold" />
          ) : (
            <span className="truncate font-medium" title={title}>
              {title}
            </span>
          )}
        </div>
      )}
      <div id="page-actions" className="hidden empty:hidden sm:flex" />
      <div className="flex shrink-0 items-center gap-1">
        <div className="md:hidden">
          <SearchTrigger compact />
        </div>
        <ThemeSwitcher />
        <LayoutControls />
        <div className="hidden sm:block">
          <GitHubRepositoriesMenu />
        </div>
        {identity.mode === "demo" ? (
          <AccountSwitcher users={identity.accounts} />
        ) : (
          <SignedInAccount user={identity.user} />
        )}
      </div>
    </header>
  );
}
