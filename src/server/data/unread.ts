import { count, eq } from "drizzle-orm";

import { conversations } from "../db/fixtures/chat.ts";
import { mailDefinitions } from "../db/fixtures/mail.ts";
import { readSource } from "./source.ts";

export interface UnreadCounts {
  email: number;
  chat: number;
}

export async function demoUnreadCounts(): Promise<UnreadCounts> {
  return {
    email: mailDefinitions.filter((m) => !m.isRead).length,
    chat: conversations.filter((c) => c.isUnread).length,
  };
}

type UnreadDb = {
  select: (fields: { value: ReturnType<typeof count> }) => {
    from: (table: unknown) => {
      where: (condition: unknown) => Promise<Array<{ value: number | string }>>;
    };
  };
};

export async function queryUnreadCounts(db: UnreadDb): Promise<UnreadCounts> {
  const s = await import("../db/communications-schema.ts");
  const [[mailRow], [chatRow]] = await Promise.all([
    db.select({ value: count() }).from(s.mailMessages).where(eq(s.mailMessages.isRead, false)),
    db.select({ value: count() }).from(s.chatConversations).where(eq(s.chatConversations.isUnread, true)),
  ]);
  return {
    email: Number(mailRow?.value ?? 0),
    chat: Number(chatRow?.value ?? 0),
  };
}

export async function dbUnreadCounts(): Promise<UnreadCounts> {
  const { getDatabase } = await import("../db/client.server.ts");
  return queryUnreadCounts(getDatabase() as unknown as UnreadDb);
}

export async function readUnreadCounts(): Promise<UnreadCounts> {
  return readSource(demoUnreadCounts, dbUnreadCounts);
}
