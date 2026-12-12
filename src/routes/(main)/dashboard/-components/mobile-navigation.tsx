import { useEffect, useState } from "react";

import { Link, useRouterState } from "@tanstack/react-router";

import { Bot, FolderOpen, House, Menu, Search } from "lucide-react";

import { useSidebar } from "@/components/ui/sidebar";
export function MobileNavigation() {
  const { setOpenMobile } = useSidebar();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let previous = window.scrollY;
    const scroll = () => {
      const next = Math.max(0, window.scrollY);
      if (Math.abs(previous - next) < 8 && next > 64) return;
      setHidden(!reduced.matches && next > 64 && next > previous);
      previous = next;
    };
    const reset = () => setHidden(false);
    reduced.addEventListener("change", reset);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", scroll);
      reduced.removeEventListener("change", reset);
    };
  }, []);
  return (
    <nav
      aria-label="Quick navigation"
      data-hidden={hidden}
      onFocus={() => setHidden(false)}
      className="mobile-nav bg-card text-muted-foreground fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t text-xs font-medium transition-transform motion-safe:data-[hidden=true]:translate-y-full sm:hidden"
    >
      <Link to="/dashboard/home">
        <House />
        Home
      </Link>
      <Link
        to="/dashboard/projects"
        search={{ query: "" }}
        aria-current={path.startsWith("/dashboard/projects") ? "page" : undefined}
      >
        <FolderOpen />
        Projects
      </Link>
      <button
        type="button"
        onClick={(event) =>
          document.dispatchEvent(new CustomEvent("tenboards:search", { detail: event.currentTarget }))
        }
      >
        <Search />
        Search
      </button>
      <Link to="/dashboard/assistant">
        <Bot />
        Assistant
      </Link>
      <button type="button" onClick={() => setOpenMobile(true)}>
        <Menu />
        Menu
      </button>
    </nav>
  );
}
