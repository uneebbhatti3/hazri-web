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

const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  owner: PERMISSIONS,
  // The principal has no Fees pages.
  // The principal has everything in Exams except unpublishing, which is the owner's.
  principal: PERMISSIONS.filter(
    (p) => !p.startsWith("fees.") && p !== "exams.unpublish",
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
  ],
  // A student or parent sees the timetable of their own section, read-only.
  student: ["timetable.view", "attendance.view", "exams.view_own_result"],
  // A parent also reads the fees of their own children; the data layer scopes it.
  parent: [
    "timetable.view",
    "attendance.view",
    "fees.view",
    "exams.view_own_result",
  ],
};

// shortcut: the session does not carry a role yet, so everyone is the owner. Read it from the session once the API returns it.
// In development MOCK_ROLE=accountant (or another role) shows the app as that role.
export const currentRole: Role =
  process.env.NODE_ENV === "development" &&
  ROLES.includes(process.env.MOCK_ROLE as Role)
    ? (process.env.MOCK_ROLE as Role)
    : "owner";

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

export function can(permission: Permission, role: Role = currentRole) {
  return ROLE_PERMISSIONS[role].includes(permission);
}
