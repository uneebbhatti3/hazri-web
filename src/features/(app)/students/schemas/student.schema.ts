import { z } from "zod";

import {
  PHONE_PATTERN,
  RELATIONS,
  WITHDRAWAL_REASONS,
} from "@/lib/mock/students-shared";

// Messages are keys in the "Students.errors" namespace.
const text = (max: number) =>
  z.string().trim().min(1, "required").max(max, "tooLong");
const optional = (max: number) => z.string().trim().max(max, "tooLong");
const phone = z.string().trim().regex(PHONE_PATTERN, "phone");
const optionalPhone = z
  .string()
  .trim()
  .refine((v) => v === "" || PHONE_PATTERN.test(v), "phone");
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "required");
const optionalDate = z
  .string()
  .refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v), "required");
const bForm = z
  .string()
  .trim()
  .refine((v) => v === "" || /^\d{5}-\d{7}-\d$/.test(v), "bForm");

export const admissionSchema = z.object({
  name: text(80),
  gender: z.enum(["male", "female"]),
  dob: optionalDate,
  previousSchool: optional(80),
  bForm,
  address: text(160),
  medicalNotes: optional(200),
  guardianName: text(80),
  guardianRelation: z.enum(RELATIONS),
  guardianPhone: phone,
  /** Set when the office links a guardian who already has children here. */
  existingGuardianId: z.string(),
  secondName: optional(80),
  secondRelation: z.enum(RELATIONS),
  secondPhone: optionalPhone,
  sectionId: z.string().min(1, "required"),
  roll: z
    .string()
    .trim()
    .regex(/^\d{1,3}$/, "roll"),
  admittedOn: date,
  confirmDuplicate: z.boolean(),
});
export type AdmissionInput = z.infer<typeof admissionSchema>;

export const editSchema = admissionSchema.pick({
  name: true,
  gender: true,
  dob: true,
  previousSchool: true,
  bForm: true,
  address: true,
  medicalNotes: true,
  guardianName: true,
  guardianRelation: true,
  guardianPhone: true,
});
export type EditInput = z.infer<typeof editSchema>;

export const sectionSchema = z.object({
  sectionId: z.string().min(1, "required"),
  roll: z
    .string()
    .trim()
    .regex(/^\d{1,3}$/, "roll"),
});
export type SectionInput = z.infer<typeof sectionSchema>;

export const withdrawSchema = z.object({
  reason: z.enum(WITHDRAWAL_REASONS),
  date,
  notes: optional(300),
});
export type WithdrawInput = z.infer<typeof withdrawSchema>;
