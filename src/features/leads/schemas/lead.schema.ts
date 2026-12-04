import { z } from "zod";

export const LEAD_ROLES = [
  "owner",
  "principal",
  "admin",
  "teacher",
  "other",
] as const;

/** Phone numbers: digits, spaces, dashes and an optional leading plus. */
const phone = /^\+?[0-9][0-9\s-]{6,18}$/;

export const leadSchema = z.object({
  name: z.string().trim().min(2).max(100),
  school: z.string().trim().min(2).max(150),
  role: z.enum(LEAD_ROLES),
  city: z.string().trim().max(80),
  email: z.email(),
  phone: z.union([z.literal(""), z.string().trim().regex(phone)]),
  students: z.union([z.literal(""), z.string().regex(/^[0-9]{1,5}$/)]),
  message: z.string().trim().max(2000),
});

export type LeadInput = z.infer<typeof leadSchema>;
