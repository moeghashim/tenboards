import { createServerFn } from "@tanstack/react-start";

import { updateProductInputSchema } from "@/server/data/products-schema";

export const updateProduct = createServerFn({ method: "POST" })
  .validator((input: unknown) => updateProductInputSchema.parse(input))
  .handler(async ({ data }) => {
    const { requireSession } = await import("@/lib/auth/session.server");
    await requireSession();
    const { writeProductUpdate } = await import("@/server/data/products");
    return writeProductUpdate(data);
  });
