const ERROR_KEYS = [
  "notFound",
  "invalid",
  "ownLeave",
  "notPending",
  "overBalance",
  "overlap",
  "noSchoolDays",
  "futureDate",
  "notSchoolDay",
  "ownEmployment",
  "alreadyFormer",
  "forbidden",
  "cnicTaken",
  "required",
  "tooLong",
  "phone",
  "email",
  "cnic",
  "number",
] as const;

/** Narrows an error code from the mock client to a key in "Staff.errors". */
export const errorKey = (code: string | undefined) =>
  ERROR_KEYS.find((k) => k === code) ?? "invalid";
