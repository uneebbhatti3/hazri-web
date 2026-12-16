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
  "classes.view",
  "classes.manage",
  "sections.manage",
  "sections.assign_teacher",
  "timetable.view",
  "timetable.edit_slots",
  "timetable.assign_substitute",
  "timetable.manage_timings",
] as const;
export type Permission = (typeof PERMISSIONS)[number];

export const ROLES = [
  "owner",
  "principal",
  "teacher",
  "student",
  "parent",
] as const;
export type Role = (typeof ROLES)[number];

const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  owner: PERMISSIONS,
  principal: PERMISSIONS,
  // A teacher reads their own classes; the page scopes the data (see Scope in lib/mock/classes).
  teacher: [
    "classes.view",
    "attendance.view",
    "attendance.mark",
    "notices.view",
    "timetable.view",
  ],
  // A student or parent sees the timetable of their own section, read-only.
  student: ["timetable.view"],
  parent: ["timetable.view"],
};

// shortcut: the session does not carry a role yet, so everyone is the owner. Read it from the session once the API returns it.
export const currentRole: Role = "owner";

/** The mock session: the role and, for a teacher, which staff member they are. */
export const mockSession = {
  role: currentRole,
  teacherId: "t-03",
  /** The section a student or parent belongs to. */
  sectionId: "c-5-A",
} as const;

export function can(permission: Permission, role: Role = currentRole) {
  return ROLE_PERMISSIONS[role].includes(permission);
}
