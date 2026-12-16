import {
  dbUpdateProduct,
  demoProducts,
  demoUpdateProduct,
  ProductNotFoundError,
  updateProductInputSchema,
} from "../src/server/data/products.ts";
import assert from "node:assert/strict";
import { describe, it } from "node:test";

describe("products write contract", () => {
  it("validates name, category, status, price, and stock with zod", () => {
    assert.deepEqual(updateProductInputSchema.parse({ id: "p-1", field: "price", value: 49.95 }), {
      id: "p-1",
      field: "price",
      value: 49.95,
    });
    assert.deepEqual(updateProductInputSchema.parse({ id: "p-1", field: "stock", value: 12 }), {
      id: "p-1",
      field: "stock",
      value: 12,
    });
    assert.throws(() => updateProductInputSchema.parse({ id: "p-1", field: "name", value: "   " }));
    assert.throws(() => updateProductInputSchema.parse({ id: "p-1", field: "price", value: -1 }));
    assert.throws(() => updateProductInputSchema.parse({ id: "p-1", field: "price", value: 12.345 }));
    assert.throws(() => updateProductInputSchema.parse({ id: "p-1", field: "stock", value: -5 }));
    assert.throws(() => updateProductInputSchema.parse({ id: "p-1", field: "stock", value: 1.5 }));
    assert.throws(() => updateProductInputSchema.parse({ id: "p-1", field: "category", value: "Unknown" }));
    assert.throws(() => updateProductInputSchema.parse({ id: "p-1", field: "status", value: "Deleted" }));
  });

  it("demoUpdateProduct returns updated clone without mutating fixtures and supports session-added rows", async () => {
    const before = await demoProducts();
    const target = before.products[0];
    assert.ok(target);
    const updated = await demoUpdateProduct({ id: target.id, field: "price", value: 99.5 });
    assert.equal(updated.product?.price, 99.5);
    const after = await demoProducts({ id: target.id });
    assert.equal(after.products[0]?.price, target.price);

    const added = await demoUpdateProduct({ id: "prod-session-1", field: "stock", value: 25 });
    assert.equal(added.product, null);
    assert.equal(added.value, 25);
  });

  it("dbUpdateProduct executes Drizzle update on catalog_products with formatted numeric price", async () => {
    const calls: Array<{ patch: Record<string, unknown> }> = [];
    const mockDb = {
      update: () => ({
        set: (patch: Record<string, unknown>) => {
          calls.push({ patch });
          return {
            where: () => ({
              returning: async () => [
                {
                  id: "p-1",
                  position: 0,
                  name: "Merino Crewneck",
                  sku: "SKU-001",
                  category: "Clothing",
                  status: "Active",
                  price: "79.50",
                  stock: 42,
                  sold: 18,
                },
              ],
            }),
          };
        },
      }),
    };

    const result = await dbUpdateProduct({ id: "p-1", field: "price", value: 79.5 }, mockDb as never);
    assert.deepEqual(calls, [{ patch: { price: "79.50" } }]);
    assert.equal(result.product?.price, 79.5);
  });

  it("dbUpdateProduct throws ProductNotFoundError when no row is updated", async () => {
    const mockDb = {
      update: () => ({
        set: () => ({
          where: () => ({
            returning: async () => [],
          }),
        }),
      }),
    };

    await assert.rejects(
      () => dbUpdateProduct({ id: "missing", field: "stock", value: 10 }, mockDb as never),
      ProductNotFoundError,
    );
  });
});
