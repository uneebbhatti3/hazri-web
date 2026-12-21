import { z } from "zod";

import { EXAM_TYPES, MAX_NAME, REASON_MIN } from "@/lib/mock/exams-shared";

// Messages are keys in the "Exams.errors" namespace.
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "dateInvalid");

export const examSchema = z
  .object({
    name: z.string().trim().min(1, "nameRequired").max(MAX_NAME, "nameLong"),
    type: z.enum(EXAM_TYPES),
    term: z.union([z.literal(1), z.literal(2)]),
    grades: z.array(z.number().int().min(1).max(10)).min(1, "gradesRequired"),
    startDate: day,
    endDate: day,
    autoFill: z.boolean(),
  })
  .refine((v) => v.endDate >= v.startDate, {
    message: "dateOrder",
    path: ["endDate"],
  });
export type ExamForm = z.infer<typeof examSchema>;

const time = z.string().regex(/^\d{2}:\d{2}$/, "timeInvalid");
export const paperSchema = z
  .object({
    grade: z.number().int().min(1).max(10),
    subject: z.string().trim().min(1, "subjectRequired").max(40),
    date: day,
    start: time,
    durationMin: z
      .number("numberInvalid")
      .int("numberInvalid")
      .min(10, "durationInvalid")
      .max(360, "durationInvalid"),
    totalMarks: z
      .number("numberInvalid")
      .int("numberInvalid")
      .min(1, "totalInvalid")
      .max(200, "totalInvalid"),
    passMarks: z
      .number("numberInvalid")
      .int("numberInvalid")
      .min(0, "passInvalid"),
  })
  .refine((v) => v.passMarks <= v.totalMarks, {
    message: "passInvalid",
    path: ["passMarks"],
  });
export type PaperForm = z.infer<typeof paperSchema>;

export const reasonSchema = z
  .string()
  .trim()
  .min(REASON_MIN, "reasonRequired")
  .max(200);

export const remarkSchema = z.string().trim().max(300, "remarkLong");

export const marksSchema = z.object({
  examId: z.string().min(1),
  sectionId: z.string().min(1),
  subject: z.string().min(1),
  entries: z
    .array(
      z.object({
        pupilId: z.string().min(1),
        marks: z.number().nullable(),
      }),
    )
    .max(400),
  complete: z.boolean(),
  reason: z.string().trim().max(200).optional(),
});

export const printSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("cards"),
    examId: z.string(),
    sectionId: z.string().optional(),
    pupilId: z.string().optional(),
  }),
  z.object({
    kind: z.literal("gazette"),
    examId: z.string(),
    sectionId: z.string(),
  }),
  z.object({
    kind: z.literal("dateSheet"),
    examIds: z.array(z.string()).max(40).optional(),
    grade: z.number().int().min(1).max(10).optional(),
  }),
]);
export type PrintJob = z.infer<typeof printSchema>;
