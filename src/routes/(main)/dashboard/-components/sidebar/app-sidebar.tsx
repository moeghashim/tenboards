import { useEffect } from "react";

import { Link, useRouter, useRouterState } from "@tanstack/react-router";

import { BookOpen, Check, ChevronsUpDown, CircleHelp, Globe, MessageCircle } from "lucide-react";
import { siGithub } from "simple-icons";
import { useShallow } from "zustand/react/shallow";

import { BrandMark } from "@/components/brand/brand";
import { SimpleIcon } from "@/components/simple-icon";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { APP_LANDING_ROUTE } from "@/navigation/landing";
import type { ProjectNavigationData } from "@/navigation/project-destinations";
import { sidebarItems } from "@/navigation/sidebar/sidebar-items";
import { usePreferencesStore } from "@/stores/preferences/preferences-provider";

import { AccountSwitcher } from "../header/account-switcher";
import { LayoutControls } from "../header/layout-controls";
import type { ShellIdentity } from "../header/shell-header";
import { SignedInAccount } from "../header/signed-in-account";
import { NavMain } from "./nav-main";
import { useProjectExpansion } from "./project-expansion";

const helpLinks = [
  {
    title: "Documentation",
    href: "https://github.com/moeghashim/tenboards/blob/main/README.md",
    icon: BookOpen,
  },
  {
    title: "Report an issue",
    href: "https://github.com/moeghashim/tenboards/issues",
    icon: CircleHelp,
  },
  {
    title: "Send feedback",
    href: "https://github.com/moeghashim/tenboards/issues/new",
    icon: MessageCircle,
  },
] as const;

export function AppSidebar({
  identity,
  navigation,
  ...props
}: React.ComponentProps<typeof Sidebar> & {
  identity: ShellIdentity;
  navigation: ProjectNavigationData;
}) {
  const router = useRouter();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const expansion = useProjectExpansion(
    navigation.projects.map((p) => p.id),
    pathname,
  );
  const { setOpenMobile, toggleSidebar } = useSidebar();
  useEffect(() => {
    document.addEventListener("tenboards:sidebar", toggleSidebar);
    return () => document.removeEventListener("tenboards:sidebar", toggleSidebar);
  }, [toggleSidebar]);
  useEffect(() => router.subscribe("onResolved", () => setOpenMobile(false)), [router, setOpenMobile]);
  const { sidebarVariant, sidebarCollapsible, isSynced } = usePreferencesStore(
    useShallow((s) => ({
      sidebarVariant: s.values.sidebar_variant,
      sidebarCollapsible: s.values.sidebar_collapsible,
      isSynced: s.isSynced,
    })),
  );
  return (
    <Sidebar
      {...props}
      variant={isSynced ? sidebarVariant : props.variant}
      collapsible={isSynced ? sidebarCollapsible : props.collapsible}
    >
      <SidebarHeader className="shell-sidebar-header gap-2 px-2 pt-2 pb-1">
        <div className="flex items-center gap-1">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  aria-label="tenboards workspace"
                  className="h-8 min-w-0 flex-1 justify-start gap-2 px-2 group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:flex-none group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
                />
              }
            >
              <span className="bg-foreground text-background flex size-6 shrink-0 items-center justify-center rounded-md">
                <BrandMark className="size-3.5" />
              </span>
              <span className="truncate text-sm font-semibold group-data-[collapsible=icon]:hidden">tenboards</span>
              <ChevronsUpDown
                className="text-muted-foreground ml-auto size-3.5 shrink-0 group-data-[collapsible=icon]:hidden"
                aria-hidden="true"
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent side="bottom" align="start" sideOffset={4} className="w-56">
              <DropdownMenuGroup>
                <DropdownMenuItem render={<Link to={APP_LANDING_ROUTE} />}>
                  <span className="bg-foreground text-background flex size-5 shrink-0 items-center justify-center rounded-sm">
                    <BrandMark className="size-3" />
                  </span>
                  <span className="flex-1 truncate font-medium">tenboards</span>
                  <Check className="text-primary size-4 shrink-0" aria-hidden="true" />
                </DropdownMenuItem>
                <DropdownMenuItem render={<Link to="/" />}>
                  <Globe aria-hidden="true" />
                  <span>Homepage</span>
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem
                  render={<a href="https://github.com/moeghashim/tenboards" target="_blank" rel="noreferrer" />}
                >
                  <SimpleIcon icon={siGithub} className="fill-current" />
                  <span>tenboards on GitHub</span>
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <SidebarTrigger className="shrink-0" />
        </div>
      </SidebarHeader>
      <SidebarContent className="gap-0 px-2">
        <nav aria-label="Main navigation">
          <NavMain items={sidebarItems} navigation={navigation} expansion={expansion} />
        </nav>
      </SidebarContent>
      <SidebarFooter className="gap-0.5 border-t p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger render={<SidebarMenuButton tooltip="Help & resources" />}>
                <CircleHelp aria-hidden="true" />
                <span>Help &amp; resources</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="start" sideOffset={4} className="w-52">
                <DropdownMenuGroup>
                  {helpLinks.map(({ title, href, icon: Icon }) => (
                    <DropdownMenuItem key={title} render={<a href={href} target="_blank" rel="noreferrer" />}>
                      <Icon aria-hidden="true" />
                      <span>{title}</span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <LayoutControls sidebar />
          </SidebarMenuItem>
          <SidebarMenuItem>
            {identity.mode === "demo" ? (
              <AccountSwitcher sidebar users={identity.accounts} projects={navigation.projects} />
            ) : (
              <SignedInAccount sidebar user={identity.user} projects={navigation.projects} />
            )}
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
