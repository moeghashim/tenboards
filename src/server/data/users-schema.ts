import { z } from "zod";

export const USER_ROLES = [
  "Workspace Owner",
  "Admin",
  "Billing Admin",
  "Security Admin",
  "Team Lead",
  "Contributor",
  "Guest",
  "Read-only",
] as const;

export const USER_STATUSES = ["Active", "Pending invite", "Deactivated", "Locked", "Suspended"] as const;

export const updateUserInputSchema = z.discriminatedUnion("field", [
  z.object({
    email: z.string().email("Invalid email address"),
    field: z.literal("name"),
    value: z.string().trim().min(1, "Name is required").max(80, "Name must be 80 characters or fewer"),
  }),
  z.object({
    email: z.string().email("Invalid email address"),
    field: z.literal("role"),
    value: z.enum(USER_ROLES, { message: "Unknown role" }),
  }),
  z.object({
    email: z.string().email("Invalid email address"),
    field: z.literal("status"),
    value: z.enum(USER_STATUSES, { message: "Unknown status" }),
  }),
]);

export type UpdateUserInput = z.infer<typeof updateUserInputSchema>;
