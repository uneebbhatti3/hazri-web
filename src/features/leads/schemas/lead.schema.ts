import { z } from "zod";

export const ROLES = [
  "principal",
  "owner",
  "admin",
  "teacher",
  "other",
] as const;
export const SIZES = [
  "under100",
  "to300",
  "to700",
  "to1500",
  "over1500",
] as const;

// Messages are translation keys in "PilotForm.errors".
const required = (max: number) =>
  z.string().trim().min(1, "required").max(max, "tooLong");

export const leadSchema = z.object({
  name: required(100),
  school: required(150),
  role: z.enum(ROLES, "choose"),
  city: required(80),
  phone: required(30).regex(/^\+?[\d\s()-]{7,}$/, "phone"),
  size: z.enum(SIZES, "choose"),
  message: z.string().trim().max(1000, "tooLong"),
  consent: z.boolean().refine((value) => value, "consent"),
  // Honeypot: people never see it, so it stays empty.
  website: z.string(),
});

export type LeadInput = z.input<typeof leadSchema>;
export type Lead = z.output<typeof leadSchema>;
