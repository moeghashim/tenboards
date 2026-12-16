import { z } from "zod";

export const PRODUCT_CATEGORIES = [
  "Clothing",
  "Footwear",
  "Accessories",
  "Home & living",
  "Beauty",
  "Electronics",
] as const;

export const PRODUCT_STATUSES = ["Active", "Draft", "Archived"] as const;

const priceSchema = z
  .number({ message: "Enter a valid price" })
  .finite("Enter a valid price")
  .min(0, "Price must be 0 or greater")
  .max(1_000_000, "Price must not exceed $1,000,000")
  .refine((v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6, "Price must have at most two decimal places");

const stockSchema = z
  .number({ message: "Enter a whole number" })
  .int("Stock must be a whole number")
  .min(0, "Stock must be 0 or greater")
  .max(1_000_000, "Stock must not exceed 1,000,000");

export const updateProductInputSchema = z.discriminatedUnion("field", [
  z.object({
    id: z.string().trim().min(1, "Product ID is required"),
    field: z.literal("name"),
    value: z.string().trim().min(1, "Product name is required").max(100, "Name must be 100 characters or fewer"),
  }),
  z.object({
    id: z.string().trim().min(1, "Product ID is required"),
    field: z.literal("category"),
    value: z.enum(PRODUCT_CATEGORIES, { message: "Unknown category" }),
  }),
  z.object({
    id: z.string().trim().min(1, "Product ID is required"),
    field: z.literal("status"),
    value: z.enum(PRODUCT_STATUSES, { message: "Unknown status" }),
  }),
  z.object({
    id: z.string().trim().min(1, "Product ID is required"),
    field: z.literal("price"),
    value: priceSchema,
  }),
  z.object({
    id: z.string().trim().min(1, "Product ID is required"),
    field: z.literal("stock"),
    value: stockSchema,
  }),
]);

export type UpdateProductInput = z.infer<typeof updateProductInputSchema>;
