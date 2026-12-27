import { z } from "zod";

import {
  ATTENDANCE_STATUSES,
  CATEGORIES,
  EMPLOYMENT_TYPES,
  END_REASONS,
  GENDERS,
  LEAVE_TYPES,
} from "@/lib/mock/staff-shared";

// Messages are keys in the "Staff.errors" namespace.
const PHONE = /^03\d{2}-\d{7}$/;
const text = (max: number) =>
  z.string().trim().min(1, "required").max(max, "tooLong");
const optional = (max: number) => z.string().trim().max(max, "tooLong");
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "required");
const optionalDate = z
  .string()
  .refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v), "required");
const optionalPhone = z
  .string()
  .trim()
  .refine((v) => v === "" || PHONE.test(v), "phone");

export const staffSchema = z.object({
  name: text(80),
  gender: z.enum(GENDERS),
  dob: date,
  phone: z.string().trim().regex(PHONE, "phone"),
  email: z
    .string()
    .trim()
    .refine((v) => v === "" || /^\S+@\S+\.\S+$/.test(v), "email"),
  address: text(160),
  cnic: z
    .string()
    .trim()
    .refine((v) => v === "" || /^\d{5}-\d{7}-\d$/.test(v), "cnic"),
  emergencyName: optional(80),
  emergencyPhone: optionalPhone,
  qualification: text(80),
  experienceYears: z.number().int().min(0, "number").max(60, "number"),
  category: z.enum(CATEGORIES),
  designation: text(60),
  department: text(60),
  employmentType: z.enum(EMPLOYMENT_TYPES),
  joinedOn: date,
  contractEndsOn: optionalDate,
  salaryRupees: z.number().int().min(0, "number").max(10_000_000, "number"),
  subjects: z.string().trim().max(200, "tooLong"),
});
export type StaffInput = z.infer<typeof staffSchema>;

export const markSchema = z.object({
  date,
  entries: z
    .array(
      z.object({
        staffId: z.string().min(1),
        status: z.enum(ATTENDANCE_STATUSES),
        note: z.string().trim().max(120).nullable(),
      }),
    )
    .max(200),
});
export type MarkInput = z.infer<typeof markSchema>;

export const recordLeaveSchema = z.object({
  staffId: z.string().min(1, "required"),
  type: z.enum(LEAVE_TYPES),
  from: date,
  to: date,
  reason: text(200),
});
export type RecordLeaveInput = z.infer<typeof recordLeaveSchema>;

export const decideSchema = z
  .object({
    decision: z.enum(["approve", "reject"]),
    comment: optional(200),
  })
  .refine((v) => v.decision === "approve" || v.comment !== "", {
    path: ["comment"],
    message: "required",
  });
export type DecideInput = z.infer<typeof decideSchema>;

export const endSchema = z.object({
  date,
  reason: z.enum(END_REASONS),
  notes: optional(300),
});
export type EndInput = z.infer<typeof endSchema>;
