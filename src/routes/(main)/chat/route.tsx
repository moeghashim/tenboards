import { useEffect, useState } from "react";

import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";

import { SidebarProvider } from "@/components/ui/sidebar";
import { requireAppRoute } from "@/lib/auth/app-route";
import { seedAuthStateCache } from "@/lib/auth/state-cache";
import { useSessionRefresh } from "@/lib/auth/use-session-refresh";

import { Chat } from "./-components/chat";
import { ChatHeader } from "./-components/chat-header";
import { ChatSidebar } from "./-components/chat-sidebar";
import { ChatProvider } from "./-components/use-chat";

const loadData = createServerFn({ method: "GET" }).handler(async () => {
  const { requireSession } = await import("@/lib/auth/session.server");
  await requireSession();
  const { readChat } = await import("@/server/data/chat");
  return readChat();
});

export const Route = createFileRoute("/(main)/chat")({
  beforeLoad: requireAppRoute,
  loader: () => loadData(),
  component: Page,
});

function Page() {
  const { auth } = Route.useRouteContext();
  useEffect(() => {
    seedAuthStateCache(auth);
  }, [auth]);
  useSessionRefresh(auth.mode === "auth");
  const data = Route.useLoaderData();
  const [query, setQuery] = useState("");
  return (
    <ChatProvider data={data}>
      <div className="[--header-height:calc(--spacing(14))]">
        <SidebarProvider className="flex flex-col">
          <ChatHeader query={query} onQuery={setQuery} />
          <div className="flex flex-1">
            <ChatSidebar />
            <Chat conversations={data.conversations} query={query} onClear={() => setQuery("")} />
          </div>
        </SidebarProvider>
      </div>
    </ChatProvider>
  );
}
