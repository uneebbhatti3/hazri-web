import { z } from "zod";

import { STATUSES } from "@/lib/mock/attendance-shared";

const status = z.enum(STATUSES);

export const saveSchema = z.object({
  sectionId: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  records: z
    .array(
      z.object({ studentId: z.string(), status, note: z.string().max(200) }),
    )
    .max(200),
});

export const correctSchema = z.object({
  studentId: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  status,
  note: z.string().trim().max(200),
  reason: z.string().trim().max(200),
});
export type CorrectForm = z.infer<typeof correctSchema>;
