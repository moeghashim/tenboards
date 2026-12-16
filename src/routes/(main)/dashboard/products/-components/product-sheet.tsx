import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { PRODUCT_CATEGORIES, PRODUCT_STATUSES } from "@/server/data/products-schema";

import { number, type Product } from "./data";

export type EditableProductField = "name" | "category" | "status" | "price" | "stock";

export function ProductSheet({
  product,
  onOpenChange,
  onSaveField,
}: {
  product: Product | null;
  onOpenChange: (open: boolean) => void;
  onSaveField: (id: string, field: EditableProductField, rawValue: string) => Promise<void>;
}) {
  const [name, setName] = useState(product?.name ?? "");
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [stock, setStock] = useState(product ? String(product.stock) : "");
  const [saving, setSaving] = useState<string | null>(null);

  useEffect(() => {
    if (!product) return;
    setName(product.name);
    setPrice(String(product.price));
    setStock(String(product.stock));
  }, [product]);

  return (
    <Sheet open={product !== null} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
        {product && (
          <>
            <SheetHeader>
              <SheetTitle>{product.name}</SheetTitle>
              <SheetDescription>SKU {product.sku}</SheetDescription>
            </SheetHeader>

            <div className="flex flex-1 flex-col gap-4 px-4">
              <form
                className="flex flex-col gap-2"
                onSubmit={async (event) => {
                  event.preventDefault();
                  setSaving("name");
                  try {
                    await onSaveField(product.id, "name", name);
                  } finally {
                    setSaving(null);
                  }
                }}
              >
                <Label htmlFor="product-sheet-name">Product name</Label>
                <div className="flex gap-2">
                  <Input
                    id="product-sheet-name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    disabled={saving === "name"}
                  />
                  <Button type="submit" size="sm" disabled={saving === "name" || name.trim() === product.name}>
                    Save
                  </Button>
                </div>
              </form>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="product-sheet-category">Category</Label>
                  <Select
                    value={product.category}
                    onValueChange={(value) => {
                      if (value && value !== product.category) {
                        void onSaveField(product.id, "category", value);
                      }
                    }}
                  >
                    <SelectTrigger id="product-sheet-category" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PRODUCT_CATEGORIES.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="product-sheet-status">Status</Label>
                  <Select
                    value={product.status}
                    onValueChange={(value) => {
                      if (value && value !== product.status) {
                        void onSaveField(product.id, "status", value);
                      }
                    }}
                  >
                    <SelectTrigger id="product-sheet-status" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PRODUCT_STATUSES.map((status) => (
                        <SelectItem key={status} value={status}>
                          {status}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <form
                  className="flex flex-col gap-2"
                  onSubmit={async (event) => {
                    event.preventDefault();
                    setSaving("price");
                    try {
                      await onSaveField(product.id, "price", price);
                    } finally {
                      setSaving(null);
                    }
                  }}
                >
                  <Label htmlFor="product-sheet-price">Price (USD)</Label>
                  <div className="flex gap-2">
                    <Input
                      id="product-sheet-price"
                      inputMode="decimal"
                      value={price}
                      onChange={(event) => setPrice(event.target.value)}
                      disabled={saving === "price"}
                    />
                    <Button type="submit" size="sm" disabled={saving === "price" || Number(price) === product.price}>
                      Save
                    </Button>
                  </div>
                </form>

                <form
                  className="flex flex-col gap-2"
                  onSubmit={async (event) => {
                    event.preventDefault();
                    setSaving("stock");
                    try {
                      await onSaveField(product.id, "stock", stock);
                    } finally {
                      setSaving(null);
                    }
                  }}
                >
                  <Label htmlFor="product-sheet-stock">Stock</Label>
                  <div className="flex gap-2">
                    <Input
                      id="product-sheet-stock"
                      inputMode="numeric"
                      value={stock}
                      onChange={(event) => setStock(event.target.value)}
                      disabled={saving === "stock"}
                    />
                    <Button type="submit" size="sm" disabled={saving === "stock" || Number(stock) === product.stock}>
                      Save
                    </Button>
                  </div>
                </form>
              </div>

              <Separator />

              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-muted-foreground text-xs">SKU</dt>
                  <dd className="mt-0.5 font-mono text-xs font-medium">{product.sku}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-xs">Units sold</dt>
                  <dd className="mt-0.5 tabular-nums">{number.format(product.sold)}</dd>
                </div>
              </dl>
            </div>

            <SheetFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Close
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
