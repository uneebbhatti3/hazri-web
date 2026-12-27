const ERROR_KEYS = [
  "notFound",
  "invalid",
  "nameTaken",
  "systemRole",
  "customRole",
  "ownerLocked",
  "lockedRole",
  "reserved",
  "needsView",
  "dependency",
  "needsConfirm",
  "needsAck",
  "roleInUse",
  "emailTaken",
  "alreadyHasAccount",
  "staffNotActive",
  "notInvited",
  "deactivated",
  "sameRole",
  "lastOwner",
  "alreadyDeactivated",
  "notDeactivated",
  "staffEnded",
  "forbidden",
  "required",
  "tooLong",
  "email",
] as const;

/** Narrows an error code from the mock client to a key in "Roles.errors". */
export const errorKey = (code: string | undefined) =>
  ERROR_KEYS.find((k) => k === code) ?? "invalid";
