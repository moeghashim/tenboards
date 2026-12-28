import { demoUnreadCounts, queryUnreadCounts } from "../src/server/data/unread.ts";
import { chatConversations, mailMessages } from "../src/server/db/communications-schema.ts";
import { conversations } from "../src/server/db/fixtures/chat.ts";
import { mailDefinitions } from "../src/server/db/fixtures/mail.ts";
import assert from "node:assert/strict";
import { describe, it } from "node:test";

describe("unread counts data read", () => {
  it("counts unread mail and chat items in demo mode", async () => {
    const counts = await demoUnreadCounts();
    assert.equal(counts.email, mailDefinitions.filter((m) => !m.isRead).length);
    assert.equal(counts.chat, conversations.filter((c) => c.isUnread).length);
    assert.ok(counts.email > 0, "expected demo unread mail > 0");
    assert.ok(counts.chat > 0, "expected demo unread chat > 0");
  });

  it("queries mail_messages and chat_conversations in database mode", async () => {
    const queriedTables: unknown[] = [];
    const conditions: unknown[] = [];

    const mockDb = {
      select: () => ({
        from: (table: unknown) => {
          queriedTables.push(table);
          return {
            where: async (condition: unknown) => {
              conditions.push(condition);
              return [{ value: table === mailMessages ? 5 : 3 }];
            },
          };
        },
      }),
    };

    const counts = await queryUnreadCounts(mockDb);
    assert.deepEqual(counts, { email: 5, chat: 3 });
    assert.equal(queriedTables.length, 2);
    assert.equal(queriedTables[0], mailMessages);
    assert.equal(queriedTables[1], chatConversations);
    assert.equal(conditions.length, 2);
  });

  it("handles empty count results as zero", async () => {
    const mockDb = {
      select: () => ({
        from: () => ({
          where: async () => [],
        }),
      }),
    };
    const counts = await queryUnreadCounts(mockDb);
    assert.deepEqual(counts, { email: 0, chat: 0 });
  });
});
