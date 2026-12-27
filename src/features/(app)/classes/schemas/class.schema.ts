import { z } from "zod";

import { MAX_CAPACITY, WINGS } from "@/lib/mock/classes-shared";

// Messages are keys in the "Classes.errors" namespace.
const name = (max: number) =>
  z.string().trim().min(1, "required").max(max, "tooLong");
const count = (min: number, max: number) =>
  z.number("required").int("range").min(min, "range").max(max, "range");

/** Teacher choice in a form: a teacher id, or this value for "not assigned". */
export const NO_TEACHER = "none";

export const classSchema = z.object({
  name: name(40),
  wing: z.enum(WINGS),
  order: count(1, 999),
  createSections: z.boolean(),
  sectionCount: count(1, 12),
  sectionCapacity: count(1, MAX_CAPACITY),
});
export type ClassInput = z.infer<typeof classSchema>;

export const sectionSchema = z.object({
  classId: z.string().min(1, "required"),
  name: name(10),
  room: z.string().trim().max(20, "tooLong"),
  capacity: count(1, MAX_CAPACITY),
  teacherId: z.string(),
});
export type SectionInput = z.infer<typeof sectionSchema>;

export const assignSchema = z.object({
  id: z.string().min(1),
  teacherId: z.string(),
  reassign: z.boolean(),
});
export type AssignInput = z.infer<typeof assignSchema>;

export const toTeacherId = (value: string) =>
  value === NO_TEACHER ? null : value;
