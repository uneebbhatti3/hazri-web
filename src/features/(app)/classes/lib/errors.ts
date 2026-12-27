const ERROR_KEYS = [
  "required",
  "tooLong",
  "range",
  "duplicate",
  "notFound",
  "hasSections",
  "hasStudents",
  "teacherBusy",
  "invalid",
  "forbidden",
] as const;

/** Narrows an error code from a schema or the mock client to a key in "Classes.errors". */
export const errorKey = (code: string | undefined) =>
  ERROR_KEYS.find((k) => k === code) ?? "invalid";
