import { z } from "zod";

import { METHODS, REASON_MIN } from "@/lib/mock/fees-shared";

// Messages are keys in the "Challans.errors" namespace.
export const collectSchema = z.object({
  idempotencyKey: z.string().min(8).max(64),
  challanIds: z.array(z.string().min(1)).min(1, "noChallans").max(60),
  amountRupees: z
    .number("amountInvalid")
    .int("amountInvalid")
    .positive("amountInvalid"),
  method: z.enum(METHODS),
  reference: z.string().trim().max(60).optional(),
  expected: z.record(z.string(), z.number()),
});

export const reasonSchema = z
  .string()
  .trim()
  .min(REASON_MIN, "reasonRequired")
  .max(200);

export const adjustSchema = z.object({
  kind: z.enum(["discount", "fine"]),
  amountRupees: z
    .number("amountInvalid")
    .int("amountInvalid")
    .positive("amountInvalid"),
  reason: reasonSchema,
});
export type AdjustForm = z.infer<typeof adjustSchema>;

export const printSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("challans"), ids: z.array(z.string()).max(2000) }),
  z.object({ kind: z.literal("receipts"), ids: z.array(z.string()).max(2000) }),
  z.object({
    kind: z.literal("report"),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  }),
]);
export type PrintJob = z.infer<typeof printSchema>;
