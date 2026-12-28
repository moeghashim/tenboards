import { useContext, useSyncExternalStore } from "react";

import { Link } from "@tanstack/react-router";

import { cn } from "cn";
import { Check, ChevronsUpDown, UserRound } from "lucide-react";

import { Visits } from "@/components/navigation/visits";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarMenuButton } from "@/components/ui/sidebar";
import { getInitials } from "@/lib/utils";
import { type NavigationProject, projectPath, projectViews } from "@/navigation/project-destinations";
import { sidebarItems } from "@/navigation/sidebar/sidebar-items";

const staticPaths = new Set(
  sidebarItems
    .flatMap((group) => group.items.flatMap((item) => item.subItems ?? [item]))
    .filter((item) => !item.disabled && item.url.startsWith("/dashboard/"))
    .map((item) => item.url),
);

export function DemoProgressSection({
  authenticated = false,
  projects,
}: {
  authenticated?: boolean;
  projects: readonly NavigationProject[];
}) {
  const demoPaths = new Set<string>([
    ...staticPaths,
    ...projects.flatMap((p) => projectViews.map((v) => projectPath(p.id, v.id))),
  ]);
  const { counts } = useContext(Visits);
  const visited = new Set([...demoPaths].filter((path) => counts[path]));

  return (
    <div className="space-y-1.5 px-2 py-2">
      <div className="text-sm font-medium">{authenticated ? "Sample workspace" : "Demo mode"}</div>
      <p className="text-muted-foreground text-xs">
        Sample workspace · {visited.size} of {demoPaths.size} pages explored
      </p>
      <progress
        aria-label="Pages explored in this browser"
        value={visited.size}
        max={demoPaths.size}
        className="shell-demo-progress block h-1 w-full"
      />
    </div>
  );
}

// One selected sample identity for every account menu in the shell (sidebar
// footer and top bar). Client-only state; the server and first client render
// both use the first account, so hydration matches.
let selectedDemoAccount: string | undefined;
const demoAccountListeners = new Set<() => void>();
function subscribeDemoAccount(listener: () => void) {
  demoAccountListeners.add(listener);
  return () => demoAccountListeners.delete(listener);
}
function setSelectedDemoAccount(id: string) {
  selectedDemoAccount = id;
  for (const listener of demoAccountListeners) listener();
}
function useSelectedDemoAccount() {
  const id = useSyncExternalStore(
    subscribeDemoAccount,
    () => selectedDemoAccount,
    () => undefined,
  );
  return [id, setSelectedDemoAccount] as const;
}

export function AccountSwitcher({
  users,
  projects = [],
  sidebar = false,
}: {
  readonly users: ReadonlyArray<{
    readonly id: string;
    readonly name: string;
    readonly email: string;
    readonly avatar: string;
    readonly role: string;
  }>;
  readonly projects?: readonly NavigationProject[];
  readonly sidebar?: boolean;
}) {
  const [selectedId, setActiveId] = useSelectedDemoAccount();
  const activeId = selectedId ?? users[0]?.id;
  const activeUser = users.find((user) => user.id === activeId) ?? users[0];

  if (!activeUser) {
    return null;
  }

  const initials = getInitials(activeUser.name);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          sidebar ? (
            <SidebarMenuButton tooltip={activeUser.name} className="mt-1" />
          ) : (
            <Button variant="ghost" size="icon" aria-label={`${initials} — Demo account: ${activeUser.name}`} />
          )
        }
      >
        {sidebar ? (
          <>
            <Avatar className="size-6 shrink-0" aria-hidden="true">
              <AvatarFallback className="bg-card ring-border text-xs ring-1">{initials}</AvatarFallback>
            </Avatar>
            <span className="truncate font-medium">{activeUser.name}</span>
            <span className="sr-only"> — Demo account</span>
            <ChevronsUpDown className="text-muted-foreground ml-auto size-3.5 shrink-0" aria-hidden="true" />
          </>
        ) : (
          <Avatar className="size-8">
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="min-w-56 space-y-1 rounded-lg"
        side={sidebar ? "top" : "bottom"}
        align={sidebar ? "start" : "end"}
        sideOffset={4}
      >
        <DemoProgressSection projects={projects} />
        <DropdownMenuSeparator />
        <div className="px-2 py-1.5">
          <p className="font-medium">Demo accounts</p>
          <p className="text-muted-foreground text-xs">Switch sample identity. No sign-in required.</p>
        </div>
        {users.map((user) => (
          <DropdownMenuItem
            key={user.email}
            className={cn("p-0", user.id === activeUser.id && "bg-accent/50")}
            aria-current={user.id === activeUser.id ? "true" : undefined}
            onClick={() => setActiveId(user.id)}
          >
            <div className="flex w-full items-center gap-2 px-1 py-1.5">
              <Avatar className="size-9 rounded-lg">
                <AvatarImage src={user.avatar || undefined} alt={user.name} />
                <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
              </Avatar>
              <div className="grid min-w-0 flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">{user.name}</span>
                <span className="truncate text-xs">{user.email}</span>
              </div>
              <span
                className={cn(
                  "text-primary mr-1 flex size-5 items-center justify-center rounded-full opacity-0",
                  user.id === activeUser.id && "opacity-100",
                )}
              >
                <Check aria-hidden="true" />
              </span>
            </div>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem render={<Link to="/dashboard/profile" />}>
            <UserRound />
            View demo profile
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
