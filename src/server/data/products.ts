import { and, asc, eq } from "drizzle-orm";
import { z } from "zod";

import type {
  CatalogData,
  Category,
  Product,
  ProductStatus,
} from "../../routes/(main)/dashboard/products/-components/data.ts";
import { categories, products, statuses } from "../db/fixtures/products.ts";
import { runtimeEnvironment } from "../runtime.server.ts";
import { type UpdateProductInput, updateProductInputSchema } from "./products-schema.ts";
import { readSource, selectSource } from "./source.ts";

export {
  PRODUCT_CATEGORIES,
  PRODUCT_STATUSES,
  type UpdateProductInput,
  updateProductInputSchema,
} from "./products-schema.ts";

export class ProductNotFoundError extends Error {
  constructor(id: string) {
    super(`Product not found: ${id}`);
    this.name = "ProductNotFoundError";
  }
}

export type ProductUpdateResult = {
  id: string;
  field: UpdateProductInput["field"];
  value: UpdateProductInput["value"];
  product: Product | null;
};

const inputSchema = z.object({ id: z.string().optional(), category: z.string().optional() });
type Input = z.infer<typeof inputSchema>;
export async function demoProducts(input: Input = {}): Promise<CatalogData> {
  const { id, category } = inputSchema.parse(input);
  return structuredClone({
    products: products.filter(
      (p) => (id === undefined || p.id === id) && (category === undefined || p.category === category),
    ),
    categories: [...categories],
    statuses: [...statuses],
  });
}
export async function dbProducts(input: Input = {}): Promise<CatalogData> {
  const { id, category } = inputSchema.parse(input);
  const { getDatabase } = await import("../db/client.server.ts");
  const { catalogProducts: table, productCategories, productStatuses } = await import("../db/commerce-schema.ts");
  const db = getDatabase();
  const rows = await db
    .select()
    .from(table)
    .where(
      and(
        id === undefined ? undefined : eq(table.id, id),
        category === undefined ? undefined : eq(table.category, category),
      ),
    )
    .orderBy(asc(table.position), asc(table.id));
  const categoryRows = await db
    .select()
    .from(productCategories)
    .orderBy(asc(productCategories.position), asc(productCategories.name));
  const statusRows = await db
    .select()
    .from(productStatuses)
    .orderBy(asc(productStatuses.position), asc(productStatuses.name));
  return {
    products: rows.map(({ position: _position, ...row }) => ({
      ...row,
      category: row.category as Category,
      status: row.status as ProductStatus,
      price: Number(row.price),
    })),
    categories: categoryRows.map((row) => row.name as Category),
    statuses: statusRows.map((row) => row.name as ProductStatus),
  };
}
export async function readProducts(input: Input = {}) {
  return readSource(
    () => demoProducts(input),
    () => dbProducts(input),
  );
}

/**
 * Demo-mode update: validates and returns a cloned updated row without mutating module fixtures.
 * For session-added demo products (not in module fixtures), returns product: null with the validated patch.
 */
export async function demoUpdateProduct(input: UpdateProductInput): Promise<ProductUpdateResult> {
  const parsed = updateProductInputSchema.parse(input);
  const existing = products.find((row) => row.id === parsed.id);
  if (!existing) {
    return { id: parsed.id, field: parsed.field, value: parsed.value, product: null };
  }
  const copy = structuredClone(existing);
  if (parsed.field === "name") copy.name = parsed.value;
  else if (parsed.field === "category") copy.category = parsed.value;
  else if (parsed.field === "status") copy.status = parsed.value;
  else if (parsed.field === "price") copy.price = parsed.value;
  else copy.stock = parsed.value;
  return { id: parsed.id, field: parsed.field, value: parsed.value, product: copy };
}

type DbLike = {
  update: typeof import("../db/client.server.ts").getDatabase extends () => infer D
    ? D extends { update: infer U }
      ? U
      : never
    : never;
};

/** Database-mode update: persists the validated field on catalog_products and returns the updated row. */
export async function dbUpdateProduct(input: UpdateProductInput, dbOverride?: DbLike): Promise<ProductUpdateResult> {
  const parsed = updateProductInputSchema.parse(input);
  const { catalogProducts } = await import("../db/commerce-schema.ts");
  const db = dbOverride ?? (await import("../db/client.server.ts")).getDatabase();
  let patch: Partial<typeof catalogProducts.$inferInsert>;
  if (parsed.field === "name") patch = { name: parsed.value };
  else if (parsed.field === "category") patch = { category: parsed.value };
  else if (parsed.field === "status") patch = { status: parsed.value };
  else if (parsed.field === "price") patch = { price: parsed.value.toFixed(2) };
  else patch = { stock: parsed.value };

  const updated = await db.update(catalogProducts).set(patch).where(eq(catalogProducts.id, parsed.id)).returning();
  const row = updated[0];
  if (!row) throw new ProductNotFoundError(parsed.id);
  const { position: _position, ...rest } = row;
  return {
    id: parsed.id,
    field: parsed.field,
    value: parsed.value,
    product: {
      ...rest,
      category: rest.category as Category,
      status: rest.status as ProductStatus,
      price: Number(rest.price),
    },
  };
}

export async function writeProductUpdate(input: UpdateProductInput): Promise<ProductUpdateResult> {
  const parsed = updateProductInputSchema.parse(input);
  const source = selectSource(runtimeEnvironment());
  if (source === "demo") return demoUpdateProduct(parsed);
  try {
    return await dbUpdateProduct(parsed);
  } catch (error) {
    if (error instanceof ProductNotFoundError) throw error;
    throw new Error("Unable to save product update. Check the database connection and retry.");
  }
}
