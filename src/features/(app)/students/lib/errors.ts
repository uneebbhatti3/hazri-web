const ERROR_KEYS = [
  "notFound",
  "invalid",
  "duplicate",
  "rollTaken",
  "phoneTaken",
  "alreadyWithdrawn",
  "forbidden",
] as const;

/** Narrows an error code from the mock client to a key in "Students.errors". */
export const errorKey = (code: string | undefined) =>
  ERROR_KEYS.find((k) => k === code) ?? "invalid";
