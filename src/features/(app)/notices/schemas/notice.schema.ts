import { z } from "zod";

import {
  BODY_MAX,
  CATEGORIES,
  GROUPS,
  PRIORITIES,
  TITLE_MAX,
} from "@/lib/mock/notices-shared";

const text = z.object({
  title: z.string().max(TITLE_MAX, "tooLong"),
  body: z.string().max(BODY_MAX, "tooLong"),
});

/** What the compose sheet sends. The mock client checks the rest, as the API will. */
export const noticeSchema = z.object({
  en: text,
  ur: text,
  category: z.enum(CATEGORIES),
  priority: z.enum(PRIORITIES),
  pinned: z.boolean(),
  groups: z.array(z.enum(GROUPS)),
  scope: z.enum(["school", "sections"]),
  sections: z.array(z.string()),
  duesDays: z.number().int().min(0).nullable(),
  expiresOn: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .or(z.literal("")),
  /** "draft", "now" or "later". */
  mode: z.enum(["draft", "now", "later"]),
  date: z.string(),
  time: z.string(),
});
export type NoticeInput = z.infer<typeof noticeSchema>;
