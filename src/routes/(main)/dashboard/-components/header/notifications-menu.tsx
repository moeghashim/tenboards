import { useEffect, useState } from "react";

import { Link } from "@tanstack/react-router";

import { Bell } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import type { ShellNotificationItem } from "@/navigation/project-destinations";

const STORAGE_KEY = "tenboards:notifications-seen-at:v1";

export function NotificationsMenu({ items }: { readonly items: readonly ShellNotificationItem[] }) {
  const [open, setOpen] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);
  const newestAt = items[0]?.occurredAt ?? null;

  useEffect(() => {
    if (!newestAt) {
      setHasUnread(false);
      return;
    }
    try {
      const seenAt = window.localStorage.getItem(STORAGE_KEY);
      setHasUnread(!seenAt || newestAt > seenAt);
    } catch {
      setHasUnread(true);
    }
  }, [newestAt]);

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (nextOpen && newestAt) {
      setHasUnread(false);
      try {
        window.localStorage.setItem(STORAGE_KEY, newestAt);
      } catch {
        // Ignore storage errors in restricted environments.
      }
    }
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={hasUnread ? "Notifications (unread activity)" : "Notifications"}
            className="relative"
          />
        }
      >
        <Bell aria-hidden="true" />
        {hasUnread && (
          <span
            aria-hidden="true"
            className="bg-primary ring-background absolute top-1 right-1 size-1.5 rounded-full ring-2"
          />
        )}
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={8} className="w-80 p-0">
        <PopoverHeader className="border-b px-3 py-2.5">
          <PopoverTitle className="text-sm font-medium">Notifications</PopoverTitle>
        </PopoverHeader>
        {items.length > 0 ? (
          <ol className="divide-y">
            {items.map((item) => (
              <li key={item.id}>
                <Link
                  to="/dashboard/projects/$projectId/overview"
                  params={{ projectId: item.projectId }}
                  onClick={() => setOpen(false)}
                  className="hover:bg-accent/60 block px-3 py-2.5 transition-colors"
                >
                  <p className="text-foreground text-sm leading-snug">{item.detail}</p>
                  <div className="text-muted-foreground mt-1 flex items-center justify-between gap-2 text-xs">
                    <span className="truncate">{item.projectName}</span>
                    <time dateTime={item.occurredAt} className="shrink-0">
                      {item.relativeDate}
                    </time>
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-muted-foreground px-3 py-6 text-center text-sm">No recent activity.</p>
        )}
      </PopoverContent>
    </Popover>
  );
}
