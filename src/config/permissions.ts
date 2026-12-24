// Permission keys for product actions and modules, and which role holds which.
// The API is the authority on access; the web app uses these only to decide
// what to show.

const PERMISSIONS = [
  "students.view",
  "students.create",
  "students.update",
  "students.change_section",
  "students.withdraw",
  "students.view_fees",
  "students.view_guardian_contact",
  "students.view_sensitive",
  "attendance.view",
  "attendance.mark",
  "attendance.view_all",
  "attendance.edit_past",
  "attendance.export",
  "fees.view",
  "fees.collect",
  "fees.remind",
  "fees.generate_challans",
  "fees.adjust",
  "fees.cancel_challan",
  "fees.void_receipt",
  "fees.view_staff_breakdown",
  "fees.export",
  "staff.view",
  "staff.leave",
  "staff.manage",
  "staff.mark",
  "staff.view_salary",
  "roles.view",
  "roles.manage",
  "users.view",
  "users.manage",
  "audit.view",
  "exams.view",
  "exams.create",
  "exams.update",
  "exams.delete",
  "exams.schedule",
  "exams.enter_marks",
  "exams.correct_marks",
  "exams.publish",
  "exams.unpublish",
  "exams.view_analysis",
  "exams.print_report_cards",
  "exams.edit_remarks",
  "exams.view_own_result",
  "notices.view",
  "notices.send",
  "notices.create",
  "notices.update",
  "notices.publish",
  "notices.delete",
  "notices.target_by_dues",
  "notices.view_read_status",
  "notices.export_recipients",
  "school.view",
  "school.update",
  "school.view_registration",
  "school.update_registration",
  "school.view_bank",
  "school.update_bank",
  "school.setup",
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
  "accountant",
  "student",
  "parent",
] as const;
export type Role = (typeof ROLES)[number];

/** Access keys only the owner holds. They can never be granted to another role. */
export const RESERVED_PERMISSIONS = [
  "roles.view",
  "roles.manage",
  "users.view",
  "users.manage",
  "audit.view",
  // Only the account that owns the school sets it up.
  "school.setup",
] as const satisfies readonly Permission[];
const OWNER_ONLY: readonly Permission[] = [
  ...RESERVED_PERMISSIONS,
  "staff.view_salary",
  // Targets by fee dues, and the principal has no Fees access.
  "notices.target_by_dues",
];

// The principal reads the school profile and its registration details; editing and the bank card stay with the owner.
const PRINCIPAL_NOT: readonly Permission[] = [
  "school.update",
  "school.update_registration",
  "school.view_bank",
  "school.update_bank",
];

export const ALL_PERMISSIONS: readonly Permission[] = PERMISSIONS;

/** What each system role holds before anyone edits it. */
export const DEFAULT_ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  owner: PERMISSIONS,
  // The principal has no Fees pages.
  // The principal has everything in Exams except unpublishing, which is the owner's.
  // Access to roles and users, and salaries, stay with the owner.
  principal: PERMISSIONS.filter(
    (p) =>
      !p.startsWith("fees.") &&
      p !== "exams.unpublish" &&
      !OWNER_ONLY.includes(p) &&
      !PRINCIPAL_NOT.includes(p),
  ),
  // A teacher reads their own classes; the page scopes the data (see Scope in lib/mock/classes).
  teacher: [
    "classes.view",
    "attendance.view",
    "attendance.mark",
    "notices.view",
    "timetable.view",
    "exams.view",
    "exams.enter_marks",
    "exams.edit_remarks",
    "exams.print_report_cards",
    "students.view",
    "students.view_guardian_contact",
  ],
  // The accountant sees students with their fees, and nothing about attendance, results or sensitive details.
  accountant: [
    "students.view",
    "students.view_fees",
    "students.view_guardian_contact",
    "fees.view",
    "fees.collect",
    "fees.remind",
    "fees.generate_challans",
    "fees.adjust",
    "fees.cancel_challan",
    "fees.export",
    "notices.view",
  ],
  // A student or parent sees the timetable of their own section, read-only.
  student: [
    "timetable.view",
    "attendance.view",
    "exams.view_own_result",
    "notices.view",
  ],
  // A parent also reads the fees of their own children; the data layer scopes it.
  parent: [
    "timetable.view",
    "attendance.view",
    "fees.view",
    "exams.view_own_result",
    "notices.view",
  ],
};

/** Roles editable at run time. The roles store fills this in; until it does, the defaults apply. */
const live = () =>
  (globalThis as { __hazriRolePerms?: Map<string, readonly string[]> })
    .__hazriRolePerms;

// shortcut: the session does not carry a role yet, so everyone is the owner. Read it from the session once the API returns it.
// In development MOCK_ROLE=accountant (or another role id from the roles store) shows the app as that role.
const SEEDED_CUSTOM_ROLES = ["front_desk"];
const requested = process.env.MOCK_ROLE;
export const currentRoleId: string =
  process.env.NODE_ENV === "development" &&
  requested &&
  (ROLES.includes(requested as Role) || SEEDED_CUSTOM_ROLES.includes(requested))
    ? requested
    : "owner";
/** The system role whose data scope applies. A custom role sees all school data, like the principal. */
export const currentRole: Role = ROLES.includes(currentRoleId as Role)
  ? (currentRoleId as Role)
  : "principal";

/** The mock session: the role and, for a teacher, which staff member they are. */
export const mockSession = {
  role: currentRole,
  teacherId: "t-03",
  /** The section a student or parent belongs to. */
  sectionId: "c-5-A",
  /** The student and guardian a student or parent session belongs to. */
  studentId: "s-0001",
  guardianId: "g-0001",
} as const;

export function can(permission: Permission, role: string = currentRoleId) {
  // The owner is locked: every key, even ones added after the roles were last saved.
  if (role === "owner") return true;
  const granted = live()?.get(role);
  if (granted) return granted.includes(permission);
  return (DEFAULT_ROLE_PERMISSIONS[role as Role] ?? []).includes(permission);
}
