import { SECTIONS, type SectionId } from "@/lib/mock/school-profile-shared";

/** `?edit=<section>`: anything else is ignored. */
export function parseEdit(value: string | string[] | undefined) {
  const v = Array.isArray(value) ? value[0] : value;
  return SECTIONS.find((s) => s === v) ?? null;
}

const ERRORS = [
  "required",
  "tooLong",
  "year",
  "phone",
  "whatsapp",
  "email",
  "website",
  "logoType",
  "logoSize",
  "termOrder",
  "termOutside",
  "termOverlap",
  "levels",
  "classesRange",
  "invalid",
  "ntn",
  "account",
  "tooMany",
  "forbidden",
  "confirmNeeded",
] as const;
/** Narrows an error code from the client to a key in "School.errors". */
export const errorKey = (code: string | undefined) =>
  ERRORS.find((k) => k === code) ?? "invalid";

export type { SectionId };
