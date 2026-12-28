import { useEffect, useState } from "react";

import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";

import { z } from "zod";

import { TablePending } from "@/components/blocks";

import { AddProductDrawer } from "./-components/add-product-drawer";
import { CatalogContext } from "./-components/catalog-context";
import type { Product } from "./-components/data";
import { Products } from "./-components/products";

const loadCatalog = createServerFn({ method: "GET" }).handler(async () => {
  const { requireSession } = await import("@/lib/auth/session.server");
  await requireSession();
  const { readProducts } = await import("@/server/data/products");
  return readProducts();
});
export const Route = createFileRoute("/(main)/dashboard/products")({
  validateSearch: z.object({ new: z.union([z.string(), z.number()]).optional() }),
  head: () => ({
    meta: [
      { title: "Open Source Product Management Dashboard with shadcn/ui" },
      {
        name: "description",
        content: "Manage an ecommerce product catalog with categories, inventory, availability, pricing, and sales.",
      },
    ],
    links: [{ rel: "canonical", href: "/dashboard/products" }],
  }),
  pendingComponent: TablePending,
  pendingMs: 180,
  pendingMinMs: 150,
  loader: () => loadCatalog(),
  component: Page,
});

function Page() {
  const data = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [products, setProducts] = useState<Product[]>(data.products);

  useEffect(() => {
    setProducts(data.products);
  }, [data.products]);

  return (
    <CatalogContext value={{ ...data, products }}>
      <Products
        products={products}
        setProducts={setProducts}
        addAction={
          <AddProductDrawer
            autoOpen={String(search.new ?? "") === "1"}
            onClose={() => {
              if (String(search.new ?? "") === "1") {
                void navigate({ search: {}, replace: true });
              }
            }}
            onAddProduct={(created) => {
              setProducts((current) => [created, ...current]);
            }}
          />
        }
      />
    </CatalogContext>
  );
}
