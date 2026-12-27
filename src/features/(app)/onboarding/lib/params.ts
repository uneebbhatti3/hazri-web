import type { StepId } from "@/lib/mock/onboarding-shared";

/** The cookie that keeps the Get started card away for the rest of the session. */
export const DISMISS_COOKIE = "hazri_started_dismissed";

export const stepHref = (step: StepId | "done") =>
  `/onboarding?step=${step}` as const;

const KEYS = [
  "required",
  "email",
  "emailTaken",
  "sections",
  "levels",
  "phone",
  "whatsapp",
  "website",
  "tooLong",
  "year",
  "logoType",
  "logoSize",
  "termOrder",
  "termOutside",
  "termOverlap",
  "classesRange",
  "invalid",
] as const;

/** A message key for an error code from the data layer. */
export const errorKey = (code: string) =>
  KEYS.find((k) => k === code) ?? "invalid";
