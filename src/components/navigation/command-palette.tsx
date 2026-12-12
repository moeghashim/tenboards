import { useCallback, useContext, useEffect, useRef, useState } from "react";

import { useNavigate, useRouterState } from "@tanstack/react-router";

import { defaultFilter } from "cmdk";
import {
  File,
  Keyboard,
  Link,
  ListChecks,
  LogOut,
  type LucideIcon,
  PanelLeft,
  Settings,
  ShoppingBag,
  Sun,
  UserRound,
} from "lucide-react";

import { EmptyState } from "@/components/blocks";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Kbd } from "@/components/ui/kbd";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { toast } from "@/components/ui/toast";
import { signOut } from "@/lib/auth/client";
import {
  type ProjectNavigationData,
  projectDestination,
  projectPath,
  projectViews,
} from "@/navigation/project-destinations";
import { routeCatalog } from "@/navigation/route-catalog";
import { controls, jumps, shortcutAllowed } from "@/navigation/shortcuts";
import type { AppPath } from "@/navigation/sidebar/sidebar-items";
import { usePreferencesStore } from "@/stores/preferences/preferences-provider";

import { searchData } from "./search-data";
import { Visits } from "./visits";

const aliasRoutes = new Set(["/", "/dashboard", "/dashboard/", "/auth/v2"]);
const searchRoutes = routeCatalog.filter((item) => !aliasRoutes.has(item.route));
type Result = { label: string; context: string; icon: LucideIcon; path?: string; hint?: string; run: () => unknown };
function rowId(group: string, item: Result) {
  return `${group}-${item.label}-${item.path ?? item.context}`;
}
function Row({ item, group }: { item: Result; group: string }) {
  return (
    <CommandItem value={rowId(group, item)} onSelect={item.run} className="min-h-10 gap-3">
      <item.icon aria-hidden="true" />
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
      <span className="text-muted-foreground max-w-1/3 truncate text-xs">{item.context}</span>
      <CommandShortcut>
        <Kbd>{item.hint ?? "↵"}</Kbd>
      </CommandShortcut>
    </CommandItem>
  );
}
export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState("");
  const [query, setQuery] = useState("");
  const returnFocus = useRef<HTMLElement | null>(null);
  const input = useRef<HTMLInputElement | null>(null);
  const navigate = useNavigate();
  const shell = useRouterState({
    select: (s) =>
      s.matches.find((m) => m.routeId === "/(main)/dashboard")?.loaderData as
        | { navigation: ProjectNavigationData; identity: { mode: string } }
        | undefined,
  });
  const projects = shell?.navigation.projects ?? [];
  const { recent } = useContext(Visits);
  const [help, setHelp] = useState(false);
  const [records, setRecords] = useState<Awaited<ReturnType<typeof searchData>>>();
  const [failed, setFailed] = useState(false);
  const setPreference = usePreferencesStore((s) => s.setPreference);
  useEffect(() => {
    if (!open || !shell) return;
    let active = true;
    setFailed(false);
    searchData().then(
      (data) => {
        if (active) setRecords(data);
      },
      () => {
        if (active) setFailed(true);
      },
    );
    return () => {
      active = false;
      setRecords(undefined);
    };
  }, [open, shell]);
  useEffect(() => {
    const show = (event?: Event) => {
      returnFocus.current =
        event instanceof CustomEvent && event.detail instanceof HTMLElement
          ? event.detail
          : (document.activeElement as HTMLElement);
      setSelected("");
      setQuery(event?.type === "tenboards:dashboards" ? "Dashboards" : "");
      setOpen(true);
    };
    let until = 0;
    const down = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      const modified = event.ctrlKey || event.metaKey;
      const editing =
        event.target instanceof HTMLElement &&
        (event.target.isContentEditable ||
          event.target.closest("input,textarea,select,[role=textbox],[role=combobox]") !== null);
      const overlay = [
        ...document.querySelectorAll("[role=dialog],[role=alertdialog],[role=menu],[role=listbox]"),
      ].some((node) => node.getClientRects().length > 0);
      if (!shortcutAllowed(event, editing, overlay)) {
        until = 0;
        if (modified && key === "b") event.stopPropagation();
        return;
      }
      if (modified) {
        if (key === "k" && !event.shiftKey) {
          event.preventDefault();
          show();
        }
        return;
      }
      if (event.shiftKey && key !== "?") return;
      const jump = Date.now() < until ? jumps.find((j) => j.key === key) : undefined;
      until = 0;
      if (jump) void navigate({ to: jump.path as AppPath });
      else if (key === "g") until = Date.now() + 950;
      else if (key === controls.sidebar && shell) document.dispatchEvent(new Event("tenboards:sidebar"));
      else if (key === controls.help) setHelp(true);
      else return;
      event.preventDefault();
    };
    document.addEventListener("tenboards:dashboards", show);
    document.addEventListener("keydown", down);
    document.addEventListener("tenboards:search", show);
    return () => {
      document.removeEventListener("tenboards:dashboards", show);
      document.removeEventListener("keydown", down);
      document.removeEventListener("tenboards:search", show);
    };
  }, [navigate, shell]);

  const connectInput = useCallback((field: HTMLInputElement | null) => {
    input.current = field;
    const command = field?.closest("[cmdk-root]");
    if (!field || !command) return;
    // cmdk can omit the active descendant when filtering leaves one already-selected
    // item. Keep the combobox's accessible target aligned with the rendered selection.
    const syncSelection = () => {
      const selected = command.querySelector('[cmdk-item][aria-selected="true"]');
      const id = selected?.id;
      if (id && field.getAttribute("aria-activedescendant") !== id) field.setAttribute("aria-activedescendant", id);
      else if (!id && field.hasAttribute("aria-activedescendant")) field.removeAttribute("aria-activedescendant");
    };
    const observer = new MutationObserver(syncSelection);
    observer.observe(command, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-selected", "aria-activedescendant"],
    });
    syncSelection();
    return () => {
      observer.disconnect();
      input.current = null;
    };
  }, []);

  const select = (item: (typeof routeCatalog)[number]) => {
    setOpen(false);
    setQuery("");
    if (item.route === "/dashboard/$") void navigate({ to: "/dashboard/$", params: { _splat: "capture-not-found" } });
    else void navigate({ to: item.route as AppPath });
  };

  const pages: Result[] = searchRoutes.map((r) => ({
    label: r.label,
    context: r.group,
    icon: r.icon ?? File,
    path: r.path,
    hint: jumps.find((j) => j.path === r.path)?.hint,
    run: () => select(r),
  }));
  const projectRows: Result[] = projects.flatMap((p) =>
    projectViews.map((v) => ({
      label: `${p.name} · ${v.label}`,
      context: "Projects",
      icon: v.icon,
      path: projectPath(p.id, v.id),
      run: () => {
        setOpen(false);
        void navigate(projectDestination(p.id, v.id));
      },
    })),
  );
  const actions: Result[] = [
    {
      label: "Toggle theme",
      context: "Appearance",
      icon: Sun,
      run: () => setPreference("theme_mode", document.documentElement.classList.contains("dark") ? "light" : "dark"),
    },
    {
      label: "Copy page URL",
      context: "Clipboard",
      icon: Link,
      run: async () => {
        await navigator.clipboard.writeText(location.href);
        toast.add({ title: "Page link copied" });
      },
    },
    { label: "Keyboard shortcuts", context: "Help", icon: Keyboard, hint: controls.help, run: () => setHelp(true) },
  ];
  if (shell)
    actions.push(
      {
        label: "Open settings",
        icon: Settings,
        context: "Layout",
        run: () => document.querySelector<HTMLElement>("[data-settings-trigger=header]")?.click(),
      },
      {
        label: "Toggle sidebar",
        icon: PanelLeft,
        hint: controls.sidebar,
        context: "Layout",
        run: () => document.dispatchEvent(new Event("tenboards:sidebar")),
      },
    );
  if (shell?.identity.mode === "auth")
    actions.push({ label: "Sign out", icon: LogOut, context: "Account", run: signOut });
  const results: Result[] = [...projectRows];
  if (records && query.trim()) {
    for (const user of records.users)
      results.push({
        label: user.name,
        context: "Users",
        path: user.email,
        icon: UserRound,
        run: () => navigate({ to: "/dashboard/users", hash: user.email }),
      });
    for (const customer of records.customers)
      results.push({
        label: customer,
        context: "Customers",
        icon: ShoppingBag,
        run: () => navigate({ to: "/dashboard/ecommerce", hash: customer }),
      });
    for (const task of records.tasks)
      results.push({
        label: task.title,
        context: `Tasks · ${task.project}`,
        path: task.id,
        icon: ListChecks,
        run: () =>
          navigate({
            to: "/dashboard/projects/$projectId/list",
            params: { projectId: task.projectId },
            search: { query: task.title, sort: "position", offset: 0, limit: 10 },
          }),
      });
  }
  const groups: [string, Result[]][] = [
    ["Recent", query ? [] : recent.flatMap((path) => [...pages, ...projectRows].filter((r) => r.path === path))],
    [
      "Actions",
      actions.map((a) => ({
        ...a,
        run: async () => {
          setOpen(false);
          try {
            await a.run();
          } catch {
            toast.add({ title: `${a.label} failed`, type: "error" });
          }
        },
      })),
    ],
    ["Navigate", pages],
    [
      "Search",
      results.map((r) => ({
        ...r,
        run: () => {
          setOpen(false);
          void r.run();
        },
      })),
    ],
  ];
  // Rank the rendered rows and selection together, including async results
  // arriving after an empty query. Exact route names must beat fuzzy context.
  const term = query.trim().toLowerCase();
  const score = (r: Result) => {
    if (!term) return 1;
    const label = r.label.toLowerCase();
    if (label === term) return 3;
    if (label.startsWith(term)) return 2;
    return defaultFilter(r.label, term, [r.context, r.path ?? ""]);
  };
  const filtered = groups
    .map(([heading, rows]) => {
      const ranked = rows
        .map((item) => ({ item, rank: score(item) }))
        .filter((r) => r.rank > 0)
        .sort((a, b) => b.rank - a.rank);
      return { heading, rank: ranked[0]?.rank ?? 0, rows: ranked.map((r) => r.item) };
    })
    .filter((g) => g.rows.length)
    .sort((a, b) => b.rank - a.rank);
  const ids = filtered.flatMap((g) => g.rows.map((item) => rowId(g.heading, item)));
  return (
    <>
      <Sheet open={help} onOpenChange={setHelp}>
        <SheetContent className="overflow-y-auto p-6">
          <SheetTitle>Keyboard shortcuts</SheetTitle>
          <SheetDescription>Press the keys in sequence to jump to a page.</SheetDescription>
          {(
            [
              ["Navigate", pages.filter((p) => p.hint).map((p) => [p.label, p.hint])],
              [
                "Workspace",
                [
                  ["Search", controls.search],
                  ["Toggle sidebar", controls.sidebar],
                  ["Toggle sidebar", controls.legacySidebar],
                  ["Shortcuts", controls.help],
                ],
              ],
            ] as const
          ).map(([title, rows]) => (
            <section key={title}>
              <h2 className="text-muted-foreground mb-2 text-xs">{title}</h2>
              {rows.map(([label, hint]) => (
                <div key={hint} className="flex items-center justify-between border-b py-3">
                  {label}
                  <Kbd>{hint}</Kbd>
                </div>
              ))}
            </section>
          ))}
        </SheetContent>
      </Sheet>
      <Dialog
        open={open}
        onOpenChange={(value) => {
          setOpen(value);
          if (!value) setQuery("");
        }}
      >
        <DialogContent
          data-command-palette
          className="top-[12dvh] max-h-[76dvh] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-lg"
          initialFocus={input}
          finalFocus={() => (returnFocus.current?.isConnected ? returnFocus.current : false)}
          showCloseButton
        >
          <DialogHeader className="border-b px-4 py-3 pr-12">
            <DialogTitle className="text-sm">Quick search</DialogTitle>
            <DialogDescription>Find pages, actions and workspace records.</DialogDescription>
          </DialogHeader>
          <Command
            shouldFilter={false}
            value={ids.includes(selected) ? selected : (ids[0] ?? "")}
            onValueChange={setSelected}
            label="Search pages"
            className="[&_[data-slot=input-group]:focus-within]:outline-ring min-h-0 rounded-none! p-2 [&_[data-slot=input-group]:focus-within]:[outline:2px_solid_var(--ring)] [&_[data-slot=input-group]:focus-within]:outline-offset-2"
          >
            <CommandInput
              ref={connectInput}
              className="focus-visible:outline-none!"
              aria-label="Search pages"
              placeholder="Search pages, actions, people…"
              value={query}
              onValueChange={(value) => {
                setSelected("");
                setQuery(value);
              }}
            />
            <CommandList className="max-h-[50dvh]">
              <CommandEmpty>
                <EmptyState
                  title="No matches"
                  description="Try Users, Projects or theme."
                  action={
                    <button
                      type="button"
                      className="min-h-8 underline"
                      onClick={() => {
                        setQuery("");
                        input.current?.focus();
                      }}
                    >
                      Clear search
                    </button>
                  }
                />
              </CommandEmpty>
              {filtered.map(
                ({ heading, rows }) =>
                  rows.length > 0 && (
                    <CommandGroup heading={heading} key={heading}>
                      {rows.map((item) => (
                        <Row key={rowId(heading, item)} group={heading} item={item} />
                      ))}
                    </CommandGroup>
                  ),
              )}
            </CommandList>
          </Command>
          {failed && (
            <p role="alert" className="text-destructive px-4 py-2">
              Workspace search unavailable. Reopen to retry.
            </p>
          )}
          <div className="text-muted-foreground flex gap-4 border-t px-4 py-2 text-xs">
            <span>↑↓ Navigate</span>
            <span>↵ Open</span>
            <span className="ml-auto">Esc Close</span>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
