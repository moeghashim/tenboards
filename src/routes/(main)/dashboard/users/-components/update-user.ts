import { createServerFn } from "@tanstack/react-start";

import { updateUserInputSchema } from "@/server/data/users-schema";

export const updateUser = createServerFn({ method: "POST" })
  .validator((input: unknown) => updateUserInputSchema.parse(input))
  .handler(async ({ data }) => {
    const { requireSession } = await import("@/lib/auth/session.server");
    await requireSession();
    const { writeUserUpdate } = await import("@/server/data/users");
    return writeUserUpdate(data);
  });
