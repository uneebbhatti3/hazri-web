const ERROR_KEYS = [
  "notFound",
  "invalid",
  "teacherBusy",
  "teacherAway",
  "subjectNotInSection",
  "overlap",
  "order",
  "tooShort",
  "noLessons",
  "forbidden",
] as const;

/** Narrows an error code from the mock client to a key in "Timetable.errors". */
export const errorKey = (code: string | undefined) =>
  ERROR_KEYS.find((k) => k === code) ?? "invalid";
