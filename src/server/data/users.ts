import { asc, eq } from "drizzle-orm";
import { z } from "zod";

import { users } from "../db/fixtures/users.ts";
import { runtimeEnvironment } from "../runtime.server.ts";
import { readSource, selectSource } from "./source.ts";
import { type UpdateUserInput, updateUserInputSchema } from "./users-schema.ts";

export { type UpdateUserInput, USER_ROLES, USER_STATUSES, updateUserInputSchema } from "./users-schema.ts";

export class UserNotFoundError extends Error {
  constructor(email: string) {
    super(`User not found: ${email}`);
    this.name = "UserNotFoundError";
  }
}

const inputSchema = z.object({ email: z.string().optional() });
export type UsersInput = z.infer<typeof inputSchema>;
export async function demoUsers(input: UsersInput = {}) {
  const { email } = inputSchema.parse(input);
  return structuredClone(users.filter((row) => email === undefined || row.email === email));
}
export async function dbUsers(input: UsersInput = {}) {
  const { email } = inputSchema.parse(input);
  const { getDatabase } = await import("../db/client.server.ts");
  const { directoryUsers, workspaceMemberships } = await import("../db/schema.ts");
  const db = getDatabase();
  const rows = await db
    .select()
    .from(directoryUsers)
    .where(email === undefined ? undefined : eq(directoryUsers.email, email))
    .orderBy(asc(directoryUsers.position), asc(directoryUsers.email));
  const memberships = await db.select().from(workspaceMemberships).orderBy(asc(workspaceMemberships.position));
  return rows.map(({ position: _position, ...row }) => ({
    ...row,
    workspace: memberships.filter((m) => m.userEmail === row.email).map((m) => m.workspaceName),
  }));
}
export async function readUsers(input: UsersInput = {}) {
  return readSource(
    () => demoUsers(input),
    () => dbUsers(input),
  );
}

/** Demo-mode update: validates and returns an updated clone without mutating module fixtures. */
export async function demoUpdateUser(input: UpdateUserInput) {
  const parsed = updateUserInputSchema.parse(input);
  const existing = users.find((row) => row.email === parsed.email);
  if (!existing) throw new UserNotFoundError(parsed.email);
  const copy = structuredClone(existing);
  if (parsed.field === "name") copy.name = parsed.value;
  else if (parsed.field === "role") copy.role = parsed.value;
  else copy.status = parsed.value;
  return copy;
}

type DbLike = {
  update: typeof import("../db/client.server.ts").getDatabase extends () => infer D
    ? D extends { update: infer U }
      ? U
      : never
    : never;
  select: typeof import("../db/client.server.ts").getDatabase extends () => infer D
    ? D extends { select: infer S }
      ? S
      : never
    : never;
};

/** Database-mode update: persists the single validated field on directory_users and returns the updated row. */
export async function dbUpdateUser(input: UpdateUserInput, dbOverride?: DbLike) {
  const parsed = updateUserInputSchema.parse(input);
  const { directoryUsers, workspaceMemberships } = await import("../db/schema.ts");
  const db = dbOverride ?? (await import("../db/client.server.ts")).getDatabase();
  let patch: Partial<typeof directoryUsers.$inferInsert>;
  if (parsed.field === "name") patch = { name: parsed.value };
  else if (parsed.field === "role") patch = { role: parsed.value };
  else patch = { status: parsed.value };
  const updated = await db.update(directoryUsers).set(patch).where(eq(directoryUsers.email, parsed.email)).returning();
  const row = updated[0];
  if (!row) throw new UserNotFoundError(parsed.email);
  const memberships = await db
    .select()
    .from(workspaceMemberships)
    .where(eq(workspaceMemberships.userEmail, parsed.email))
    .orderBy(asc(workspaceMemberships.position));
  const { position: _position, ...rest } = row;
  return {
    ...rest,
    workspace: memberships.map((m) => m.workspaceName),
  };
}

export async function writeUserUpdate(input: UpdateUserInput) {
  const parsed = updateUserInputSchema.parse(input);
  const source = selectSource(runtimeEnvironment());
  if (source === "demo") return demoUpdateUser(parsed);
  try {
    return await dbUpdateUser(parsed);
  } catch (error) {
    if (error instanceof UserNotFoundError) throw error;
    throw new Error("Unable to save user update. Check the database connection and retry.");
  }
}
