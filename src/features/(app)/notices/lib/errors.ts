const ERROR_KEYS = [
  "notFound",
  "invalid",
  "noLanguage",
  "tooLong",
  "incomplete",
  "noAudience",
  "noSections",
  "duesNeedsParents",
  "noReach",
  "pastSchedule",
  "badExpiry",
  "pinNeedsExpiry",
  "locked",
  "cannotUnschedule",
  "notPublished",
  "notDraft",
  "forbidden",
] as const;

/** Narrows an error code from the mock client to a key in "Notices.errors". */
export const errorKey = (code: string | undefined) =>
  ERROR_KEYS.find((k) => k === code) ?? "invalid";
