import {
  type Dispatch,
  type ReactNode,
  type SetStateAction,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { Barcode, Boxes, DollarSign, Folder, Package, Search, Tag, TrendingUp } from "lucide-react";

import {
  DashboardCard as Card,
  type CellSaveStatus,
  type ColumnFilter,
  EmptyState,
  FilterSelect,
  PageHeader,
  type RecordColumn,
  RecordTable,
  type SortState,
  type TagTone,
} from "@/components/blocks";
import { Button } from "@/components/ui/button";
import { CardContent, CardHeader } from "@/components/ui/card";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { toast } from "@/components/ui/toast";
import { PRODUCT_CATEGORIES, PRODUCT_STATUSES, type UpdateProductInput } from "@/server/data/products-schema";

import { MobileFilters } from "../../-components/mobile-controls";
import { useCatalog } from "./catalog-context";
import { currency, number, type Product, type ProductStatus } from "./data";
import { type EditableProductField, ProductSheet } from "./product-sheet";
import { updateProduct } from "./update-product";

const categoryTones: Record<string, TagTone> = {
  Clothing: "blue",
  Footwear: "violet",
  Accessories: "teal",
  "Home & living": "amber",
  Beauty: "green",
  Electronics: "gray",
};

const statusTones: Record<ProductStatus, TagTone> = {
  Active: "green",
  Draft: "amber",
  Archived: "gray",
};

const categoryOptions = PRODUCT_CATEGORIES.map((category) => ({
  value: category,
  tone: categoryTones[category] ?? ("gray" as const),
}));

const statusOptions = PRODUCT_STATUSES.map((status) => ({
  value: status,
  tone: statusTones[status],
}));

const columns: RecordColumn<Product>[] = [
  {
    id: "name",
    header: "Product",
    icon: Package,
    type: "text",
    accessor: (row) => row.name,
    width: 240,
    editable: true,
    aggregate: "count",
  },
  {
    id: "sku",
    header: "SKU",
    icon: Barcode,
    type: "text",
    accessor: (row) => row.sku,
    width: 145,
    editable: false,
  },
  {
    id: "category",
    header: "Category",
    icon: Folder,
    type: "tag",
    accessor: (row) => row.category,
    width: 155,
    editable: true,
    options: categoryOptions,
  },
  {
    id: "status",
    header: "Status",
    icon: Tag,
    type: "tag",
    accessor: (row) => row.status,
    width: 125,
    editable: true,
    options: statusOptions,
  },
  {
    id: "price",
    header: "Price",
    icon: DollarSign,
    type: "currency",
    accessor: (row) => row.price,
    width: 125,
    editable: true,
    format: (v) => currency.format(v),
    aggregate: "avg",
  },
  {
    id: "stock",
    header: "Stock",
    icon: Boxes,
    type: "number",
    accessor: (row) => row.stock,
    width: 115,
    editable: true,
    inputType: "numeric",
    format: (v) => number.format(v),
    aggregate: "sum",
  },
  {
    id: "sold",
    header: "Sold",
    icon: TrendingUp,
    type: "number",
    accessor: (row) => row.sold,
    width: 115,
    editable: false,
    format: (v) => number.format(v),
    aggregate: "sum",
  },
];

function errorReason(error: unknown): string {
  if (error instanceof Error && error.message.trim()) {
    try {
      const parsed = JSON.parse(error.message) as Array<{ message?: string }>;
      if (Array.isArray(parsed) && parsed[0]?.message) return parsed[0].message;
    } catch {
      // Plain error message
    }
    return error.message;
  }
  return "Request failed. Please try again.";
}

export function Products({
  products,
  setProducts,
  addAction,
}: {
  products: Product[];
  setProducts: Dispatch<SetStateAction<Product[]>>;
  /** Route-owned "Add product" control shown in the card header. */
  addAction?: ReactNode;
}) {
  const { categories, statuses } = useCatalog();
  const [selection, setSelection] = useState<string[]>([]);
  const [sort, setSort] = useState<SortState>(null);
  const [tableFilters, setTableFilters] = useState<ColumnFilter[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [category, setCategory] = useState("All");
  const [openRowId, setOpenRowId] = useState<string | null>(null);
  const [cellStatus, setCellStatus] = useState<Record<string, CellSaveStatus>>({});
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const timer of timers.values()) clearTimeout(timer);
      timers.clear();
    };
  }, []);

  const setStatusBriefly = useCallback((key: string, next: CellSaveStatus, clearAfterMs?: number) => {
    const prev = timersRef.current.get(key);
    if (prev) clearTimeout(prev);
    setCellStatus((current) => ({ ...current, [key]: next }));
    if (clearAfterMs) {
      const id = setTimeout(() => {
        setCellStatus((current) => {
          const copy = { ...current };
          delete copy[key];
          return copy;
        });
        timersRef.current.delete(key);
      }, clearAfterMs);
      timersRef.current.set(key, id);
    }
  }, []);

  // Read the latest rows synchronously: React may defer state updaters, so snapshots taken
  // inside them can still be undefined when the request starts.
  const productsRef = useRef(products);
  productsRef.current = products;

  const saveField = useCallback(
    async (id: string, field: EditableProductField, rawValue: string) => {
      const key = `${id}:${field}`;
      let optimisticValue: string | number = rawValue;
      if (field === "price" || field === "stock") {
        const cleaned = rawValue.replace(/[\s,$]/g, "");
        optimisticValue = cleaned === "" ? Number.NaN : Number(cleaned);
      }
      // Unparseable numbers skip the optimistic update; the server rejects them with a visible error.
      const optimistic = !(typeof optimisticValue === "number" && Number.isNaN(optimisticValue));
      const before = productsRef.current.find((p) => p.id === id);
      if (!before) return;
      const previous = before[field];
      const setField = (next: string | number, onlyIf?: string | number) =>
        setProducts((current) =>
          current.map((row) =>
            row.id === id && (onlyIf === undefined || row[field] === onlyIf) ? { ...row, [field]: next } : row,
          ),
        );
      if (optimistic) setField(optimisticValue);
      setStatusBriefly(key, "saving");

      try {
        let payload: UpdateProductInput;
        if (field === "name") {
          payload = { id, field, value: rawValue };
        } else if (field === "category") {
          payload = { id, field, value: rawValue as (typeof PRODUCT_CATEGORIES)[number] };
        } else if (field === "status") {
          payload = { id, field, value: rawValue as (typeof PRODUCT_STATUSES)[number] };
        } else {
          payload = { id, field, value: optimisticValue as number };
        }
        const result = await updateProduct({ data: payload });
        // Merge only the saved field: demo responses are built from the fixture and would drop other edits.
        setField(result.value, optimisticValue);
        setStatusBriefly(key, "saved", 1200);
      } catch (error) {
        // Roll back only this field, and only if no newer edit has replaced the optimistic value.
        setField(previous, optimisticValue);
        setStatusBriefly(key, "error", 2500);
        toast({
          title: "Could not save change",
          description: errorReason(error),
          type: "error",
        });
      }
    },
    [setProducts, setStatusBriefly],
  );

  const handleCellCommit = useCallback(
    (rowId: string, columnId: string, value: string | boolean) => {
      if (
        columnId !== "name" &&
        columnId !== "category" &&
        columnId !== "status" &&
        columnId !== "price" &&
        columnId !== "stock"
      ) {
        return;
      }
      void saveField(rowId, columnId, String(value));
    },
    [saveField],
  );

  const duplicateProduct = useCallback(
    (product: Product) => {
      const id = `prod-${crypto.randomUUID().slice(0, 8)}`;
      setProducts((current) => [
        {
          ...product,
          id,
          name: `${product.name} (copy)`,
          sku: `COPY-${id.slice(-6).toUpperCase()}`,
          status: "Draft",
          sold: 0,
        },
        ...current,
      ]);
      toast({ title: "Product duplicated as a draft.", type: "success" });
    },
    [setProducts],
  );

  const visibleRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((product) => {
      if (q && !`${product.name} ${product.sku}`.toLowerCase().includes(q)) return false;
      if (status !== "All" && product.status !== status) return false;
      if (category !== "All" && product.category !== category) return false;
      return true;
    });
  }, [products, search, status, category]);

  const statusCounts = useMemo(() => {
    let active = 0;
    let draft = 0;
    let archived = 0;
    for (const row of visibleRows) {
      if (row.status === "Active") active++;
      else if (row.status === "Draft") draft++;
      else archived++;
    }
    return { active, draft, archived };
  }, [visibleRows]);

  const openProduct = useMemo(() => products.find((p) => p.id === openRowId) ?? null, [products, openRowId]);

  const resetFilters = () => {
    setSearch("");
    setStatus("All");
    setCategory("All");
    setTableFilters([]);
  };

  return (
    <Card>
      <CardHeader className="border-b">
        <PageHeader
          title="Products"
          description="Manage your catalog, inventory, pricing, and product availability. Click any editable cell or press Enter to edit inline."
          actions={
            <>
              <InputGroup className="w-full md:w-64">
                <InputGroupAddon align="inline-start">
                  <Search className="size-3.5" />
                </InputGroupAddon>
                <InputGroupInput
                  className="h-8"
                  type="text"
                  aria-label="Search products"
                  placeholder="Search products…"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </InputGroup>
              {addAction}
            </>
          }
        />
      </CardHeader>

      <CardContent className="flex flex-col gap-4 px-0 pb-0">
        <div className="px-4 sm:hidden">
          <MobileFilters
            fields={[
              {
                id: "status",
                label: "Status",
                value: status,
                options: ["All", ...statuses].map((value) => ({ value, label: value })),
              },
              {
                id: "category",
                label: "Category",
                value: category,
                options: ["All", ...categories].map((value) => ({ value, label: value })),
              },
            ]}
            apply={(values) => {
              if (values.status !== undefined) setStatus(values.status || "All");
              if (values.category !== undefined) setCategory(values.category || "All");
            }}
          />
        </div>
        <div className="hidden flex-wrap items-center gap-2 px-4 sm:flex">
          {(search || status !== "All" || category !== "All") && (
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              Clear filters
            </Button>
          )}
          <FilterSelect
            label="Status"
            value={status}
            options={["All", ...statuses].map((value) => ({ value, label: value }))}
            onValueChange={(value) => setStatus(value || "All")}
          />
          <FilterSelect
            label="Category"
            value={category}
            options={["All", ...categories].map((value) => ({ value, label: value }))}
            onValueChange={(value) => setCategory(value || "All")}
          />
        </div>

        <div className="text-muted-foreground flex flex-wrap items-center justify-between gap-2 px-4 text-sm tabular-nums">
          <div className="flex flex-wrap items-center gap-2" aria-live="polite">
            <span>{selection.length} selected</span>
            <span>·</span>
            <span>
              {visibleRows.length} products ({statusCounts.active} active, {statusCounts.draft} draft,{" "}
              {statusCounts.archived} archived)
            </span>
          </div>
          {selection.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  for (const id of selection) {
                    void saveField(id, "status", "Archived");
                  }
                }}
              >
                Archive selected
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setSelection([])}>
                Clear selection
              </Button>
            </div>
          )}
        </div>

        <div className="flex h-140 flex-col border-t">
          <RecordTable
            data={visibleRows}
            getRowId={(row) => row.id}
            columns={columns}
            selection={selection}
            onSelectionChange={setSelection}
            sort={sort}
            onSortChange={setSort}
            filters={tableFilters}
            onFiltersChange={setTableFilters}
            cellStatus={cellStatus}
            onCellCommit={handleCellCommit}
            openRowId={openRowId}
            onRowOpen={(id) => setOpenRowId(id)}
            aria-label="Products catalog"
            rowMenu={(target) => {
              const targetProduct = products.find((p) => p.id === target.rowId);
              return (
                <>
                  <RecordTable.MenuItem onSelect={() => setOpenRowId(target.rowId)}>
                    View &amp; edit details
                  </RecordTable.MenuItem>
                  {targetProduct && (
                    <RecordTable.MenuItem onSelect={() => duplicateProduct(targetProduct)}>
                      Duplicate as draft
                    </RecordTable.MenuItem>
                  )}
                  {targetProduct && (
                    <RecordTable.MenuItem
                      onSelect={async () => {
                        try {
                          await navigator.clipboard.writeText(targetProduct.sku);
                          toast({ title: "SKU copied", description: targetProduct.sku, type: "success" });
                        } catch {
                          toast({ title: "Copy unavailable", description: targetProduct.sku, type: "info" });
                        }
                      }}
                    >
                      Copy SKU
                    </RecordTable.MenuItem>
                  )}
                  <RecordTable.MenuSeparator />
                  <RecordTable.MenuItem
                    variant="danger"
                    onSelect={() => {
                      for (const id of target.rowIds) {
                        void saveField(id, "status", "Archived");
                      }
                    }}
                  >
                    Archive {target.rowIds.length > 1 ? `(${target.rowIds.length})` : "product"}
                  </RecordTable.MenuItem>
                </>
              );
            }}
            empty={
              <EmptyState
                title="No matching products"
                description="Try adjusting your search or filter selections."
                onClear={resetFilters}
              />
            }
          />
        </div>
      </CardContent>

      <ProductSheet
        product={openProduct}
        onOpenChange={(open) => {
          if (!open) setOpenRowId(null);
        }}
        onSaveField={saveField}
      />
    </Card>
  );
}
