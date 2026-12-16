import {
  dbUpdateUser,
  demoUpdateUser,
  demoUsers,
  UserNotFoundError,
  updateUserInputSchema,
} from "../src/server/data/users.ts";
import assert from "node:assert/strict";
import { describe, it } from "node:test";

describe("users write contract", () => {
  it("validates name, role, and status with zod", () => {
    assert.deepEqual(
      updateUserInputSchema.parse({ email: "alex@example.com", field: "name", value: "  Alex Morgan  " }),
      { email: "alex@example.com", field: "name", value: "Alex Morgan" },
    );
    assert.throws(() => updateUserInputSchema.parse({ email: "alex@example.com", field: "name", value: "   " }));
    assert.throws(() =>
      updateUserInputSchema.parse({ email: "alex@example.com", field: "name", value: "a".repeat(81) }),
    );
    assert.throws(() => updateUserInputSchema.parse({ email: "alex@example.com", field: "role", value: "Superuser" }));
    assert.throws(() => updateUserInputSchema.parse({ email: "alex@example.com", field: "status", value: "Deleted" }));
  });

  it("demoUpdateUser returns an updated row without mutating module fixtures", async () => {
    const before = await demoUsers();
    const target = before[0];
    assert.ok(target);
    const updated = await demoUpdateUser({ email: target.email, field: "name", value: "Updated Demo Name" });
    assert.equal(updated.name, "Updated Demo Name");
    const after = await demoUsers({ email: target.email });
    assert.equal(after[0]?.name, target.name);
  });

  it("dbUpdateUser executes Drizzle update on directory_users and joins memberships", async () => {
    const calls: Array<{ patch: Record<string, unknown> }> = [];
    const mockDb = {
      update: () => ({
        set: (patch: Record<string, unknown>) => {
          calls.push({ patch });
          return {
            where: () => ({
              returning: async () => [
                {
                  email: "alex@example.com",
                  position: 0,
                  name: "Alex Updated",
                  role: "Admin",
                  status: "Active" as const,
                  team: "Platform" as const,
                  joinedDate: "12 Jan 2025, 10:00 AM",
                  lastActive: 5,
                },
              ],
            }),
          };
        },
      }),
      select: () => ({
        from: () => ({
          where: () => ({
            orderBy: async () => [
              { userEmail: "alex@example.com", workspaceName: "Acme Inc.", position: 0 },
              { userEmail: "alex@example.com", workspaceName: "Sandbox", position: 1 },
            ],
          }),
        }),
      }),
    };

    const result = await dbUpdateUser(
      { email: "alex@example.com", field: "name", value: "Alex Updated" },
      mockDb as never,
    );
    assert.deepEqual(calls, [{ patch: { name: "Alex Updated" } }]);
    assert.equal(result.name, "Alex Updated");
    assert.deepEqual(result.workspace, ["Acme Inc.", "Sandbox"]);
  });

  it("dbUpdateUser throws UserNotFoundError when no row is updated", async () => {
    const mockDb = {
      update: () => ({
        set: () => ({
          where: () => ({
            returning: async () => [],
          }),
        }),
      }),
      select: () => ({ from: () => ({ where: () => ({ orderBy: async () => [] }) }) }),
    };

    await assert.rejects(
      () => dbUpdateUser({ email: "missing@example.com", field: "status", value: "Locked" }, mockDb as never),
      UserNotFoundError,
    );
  });
});
