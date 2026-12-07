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
  // The API accepts 1 to 100,000 students.
  students: z.union([z.literal(""), z.string().regex(/^[1-9][0-9]{0,4}$/)]),
  message: z.string().trim().max(2000),
});

export type LeadInput = z.infer<typeof leadSchema>;

/** Body of POST /v1/contact on hazri-api. */
export type ContactRequest = {
  name: string;
  schoolName: string;
  role: "OWNER" | "PRINCIPAL" | "OFFICE_STAFF" | "TEACHER" | "OTHER";
  email: string;
  city?: string;
  phone?: string;
  studentCount?: number;
  message?: string;
};

const API_ROLE = {
  owner: "OWNER",
  principal: "PRINCIPAL",
  admin: "OFFICE_STAFF",
  teacher: "TEACHER",
  other: "OTHER",
} as const satisfies Record<
  (typeof LEAD_ROLES)[number],
  ContactRequest["role"]
>;

/** Maps the form to the API body. Empty optional fields are left out. */
export function toContactRequest(input: LeadInput): ContactRequest {
  return {
    name: input.name,
    schoolName: input.school,
    role: API_ROLE[input.role],
    email: input.email,
    city: input.city || undefined,
    phone: input.phone || undefined,
    studentCount: input.students ? Number(input.students) : undefined,
    message: input.message || undefined,
  };
}
