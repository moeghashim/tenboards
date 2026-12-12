import { createContext, type ReactNode, useEffect, useRef, useState } from "react";

import { useRouterState } from "@tanstack/react-router";

import { routeCatalog } from "@/navigation/route-catalog";

type History = { recent: string[]; counts: Record<string, number> };
const empty: History = { recent: [], counts: {} };
export const Visits = createContext(empty);
export function VisitProvider({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (s) => s.resolvedLocation?.pathname ?? s.location.pathname });
  const [history, setHistory] = useState(empty);
  const last = useRef("");
  useEffect(() => {
    if (
      last.current === path ||
      !(
        routeCatalog.some((r) => r.path === path && r.path.startsWith("/dashboard/")) ||
        /^\/dashboard\/projects\/[\w:-]+\/(board|list|overview|timeline|files)$/.test(path)
      )
    )
      return;
    last.current = path;
    let previous = history;
    try {
      const saved = JSON.parse(localStorage.getItem("tenboards:visits") ?? "null");
      if (
        Array.isArray(saved?.recent) &&
        saved.recent.every((p: unknown) => typeof p === "string") &&
        saved.counts &&
        Object.values(saved.counts).every(Number.isSafeInteger)
      )
        previous = saved;
    } catch {
      /* Storage can be disabled. Keep in-memory history. */
    }
    const next = {
      recent: [path, ...previous.recent.filter((p) => p !== path)].slice(0, 5),
      counts: { ...previous.counts, [path]: (previous.counts[path] ?? 0) + 1 },
    };
    setHistory(next);
    try {
      localStorage.setItem("tenboards:visits", JSON.stringify(next));
    } catch {
      /* Storage can be disabled. Keep in-memory history. */
    }
  }, [path, history]);
  return <Visits.Provider value={history}>{children}</Visits.Provider>;
}
