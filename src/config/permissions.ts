// Permission keys for product actions and modules, and which role holds which.
// The API is the authority on access; the web app uses these only to decide
// what to show.

const PERMISSIONS = [
  "students.view",
  "students.create",
  "attendance.view",
  "attendance.mark",
  "fees.view",
  "fees.collect",
  "fees.remind",
  "fees.challans",
  "staff.view",
  "staff.leave",
  "exams.view",
  "exams.publish",
  "notices.view",
  "notices.send",
] as const;
export type Permission = (typeof PERMISSIONS)[number];

export const ROLES = ["owner"] as const;
export type Role = (typeof ROLES)[number];

const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  owner: PERMISSIONS,
};

// shortcut: the session does not carry a role yet, so everyone is the owner. Read it from the session once the API returns it.
export const currentRole: Role = "owner";

export function can(permission: Permission, role: Role = currentRole) {
  return ROLE_PERMISSIONS[role].includes(permission);
}
