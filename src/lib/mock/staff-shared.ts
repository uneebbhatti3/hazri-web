// Constants, types and pure helpers the staff pages share with the browser. No school data here.
import { isSchoolDay } from "./calendar.ts";
import { TODAY } from "./today.ts";

export const TODAY_ISO = TODAY;

export const VIEWS = ["directory", "attendance", "leave"] as const;
export type View = (typeof VIEWS)[number];
export const ATTENDANCE_SUBS = ["day", "register"] as const;
export const PROFILE_TABS = [
  "overview",
  "employment",
  "teaching",
  "attendance",
  "leave",
] as const;
export type ProfileTab = (typeof PROFILE_TABS)[number];

export const CATEGORIES = ["teacher", "administration", "support"] as const;
export type Category = (typeof CATEGORIES)[number];
export const EMPLOYMENT_TYPES = ["full_time", "part_time", "contract"] as const;
export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];
export const GENDERS = ["male", "female"] as const;
export const STAFF_STATUSES = ["active", "former", "all"] as const;
export const END_REASONS = [
  "resigned",
  "retired",
  "terminated",
  "contract_ended",
  "other",
] as const;
export type EndReason = (typeof END_REASONS)[number];

export const ATTENDANCE_STATUSES = ["present", "late", "absent"] as const;
export type AttendanceStatus = (typeof ATTENDANCE_STATUSES)[number];
/** Today's status of a staff member: leave wins, then the record, then not marked. */
export type DayStatus = AttendanceStatus | "leave" | "notMarked";
export const DAY_FILTERS = [
  "all",
  "in",
  "present",
  "late",
  "absent",
  "leave",
  "notMarked",
] as const;
export const REGISTER_FILTERS = ["all", "absent", "late", "leave"] as const;

export const LEAVE_TYPES = ["casual", "sick", "annual", "unpaid"] as const;
export type LeaveType = (typeof LEAVE_TYPES)[number];
export const LEAVE_STATUSES = [
  "pending",
  "approved",
  "rejected",
  "cancelled",
] as const;
export type LeaveStatus = (typeof LEAVE_STATUSES)[number];
/** Days a year each paid type allows. Unpaid has no limit. */
export const LEAVE_POLICY: Record<LeaveType, number | null> = {
  casual: 10,
  sick: 8,
  annual: 14,
  unpaid: null,
};

export const PAGE_SIZES = [25, 50, 100] as const;
export const SORTS = ["name", "designation", "joined", "absences"] as const;
export const DIRS = ["asc", "desc"] as const;
export const FLAGS = ["all", "incomplete", "contract"] as const;

/** A contract ending within this many days needs the owner's attention. */
export const CONTRACT_SOON_DAYS = 30;
/** Frequent absence or lateness is measured over this many school days. */
export const FREQUENT_WINDOW = 60;
export const FREQUENT_ABSENCES = 5;
export const FREQUENT_LATES = 8;

export const DESIGNATIONS: Record<Category, readonly string[]> = {
  teacher: [
    "Head of Department",
    "Senior Teacher",
    "Teacher",
    "Junior Teacher",
  ],
  administration: [
    "Principal",
    "Vice Principal",
    "Head Accountant",
    "Accountant",
    "Admissions Coordinator",
    "Office Manager",
    "Clerk",
    "Receptionist",
  ],
  support: ["Security Guard", "Peon", "Cleaner", "Driver"],
};
export const DEPARTMENTS = [
  "Sciences",
  "Mathematics",
  "Languages",
  "Humanities",
  "Computer Science",
  "Primary",
  "Administration",
  "Accounts",
  "Security",
  "Support",
] as const;

export type StaffMember = {
  id: string;
  name: string;
  gender: (typeof GENDERS)[number];
  dob: string;
  phone: string;
  email: string | null;
  address: string;
  cnic: string | null;
  emergencyName: string | null;
  emergencyPhone: string | null;
  qualification: string;
  experienceYears: number;
  category: Category;
  designation: string;
  department: string;
  employmentType: EmploymentType;
  joinedOn: string;
  contractEndsOn: string | null;
  salaryPaisa: number;
  subjects: string[];
  status: "active" | "former";
  endedOn: string | null;
  endReason: EndReason | null;
  endNotes: string | null;
};

export type StaffAttendanceRecord = {
  staffId: string;
  date: string;
  status: AttendanceStatus;
  note: string | null;
  /** A staff id, or "owner". */
  markedBy: string | null;
  markedAt: string | null;
  edited: boolean;
};

export type LeaveRequest = {
  id: string;
  staffId: string;
  type: LeaveType;
  from: string;
  to: string;
  /** School days between from and to. */
  days: number;
  reason: string;
  status: LeaveStatus;
  requestedOn: string;
  decidedBy: string | null;
  decidedOn: string | null;
  decisionComment: string | null;
};

export type AuditAction =
  | "attendance_marked"
  | "attendance_corrected"
  | "leave_approved"
  | "leave_rejected"
  | "leave_cancelled"
  | "leave_recorded"
  | "staff_added"
  | "staff_updated"
  | "employment_ended";
export type AuditEvent = {
  id: string;
  at: string;
  /** A staff id, or "owner". */
  by: string;
  staffId: string;
  action: AuditAction;
  data: Record<string, string>;
};

export type Filters = {
  q: string;
  category: Category | "all";
  designation: string;
  department: string;
  type: EmploymentType | "all";
  status: (typeof STAFF_STATUSES)[number];
  today: (typeof DAY_FILTERS)[number];
  flag: (typeof FLAGS)[number];
  sort: (typeof SORTS)[number];
  dir: (typeof DIRS)[number];
  page: number;
  pageSize: (typeof PAGE_SIZES)[number];
};
export const DEFAULT_FILTERS: Filters = {
  q: "",
  category: "all",
  designation: "",
  department: "",
  type: "all",
  status: "active",
  today: "all",
  flag: "all",
  sort: "name",
  dir: "asc",
  page: 1,
  pageSize: 25,
};

export type LeaveFilters = {
  status: LeaveStatus | "all";
  type: LeaveType | "all";
  month: string;
};

export type Scope = { role: string; staffId: string | null };

export type MutationResult =
  | { ok: true; id: string }
  | {
      ok: false;
      error:
        | "notFound"
        | "invalid"
        | "ownLeave"
        | "notPending"
        | "overBalance"
        | "overlap"
        | "noSchoolDays"
        | "futureDate"
        | "notSchoolDay"
        | "ownEmployment"
        | "alreadyFormer";
      detail?: string;
    };

// ---------------------------------------------------------------------------
// Pure helpers
// ---------------------------------------------------------------------------

const DAY = 86_400_000;
const at = (date: string) => Date.parse(`${date}T12:00:00Z`);
export const isoOf = (t: number) => new Date(t).toISOString().slice(0, 10);

export const addDays = (date: string, n: number) => isoOf(at(date) + n * DAY);
export const daysBetween = (a: string, b: string) =>
  Math.round((at(b) - at(a)) / DAY);

/** School days between two dates, both included. */
export function workingDays(from: string, to: string) {
  let n = 0;
  for (let t = at(from); t <= at(to); t += DAY) {
    if (isSchoolDay(isoOf(t))) n++;
  }
  return n;
}
export function schoolDaysIn(from: string, to: string) {
  const out: string[] = [];
  for (let t = at(from); t <= at(to); t += DAY) {
    if (isSchoolDay(isoOf(t))) out.push(isoOf(t));
  }
  return out;
}

/** Present and Late count as in. */
export const isIn = (s: DayStatus) => s === "present" || s === "late";

export type Missing = "cnic" | "emergency";
export const missingFields = (
  m: Pick<StaffMember, "cnic" | "emergencyName" | "emergencyPhone">,
): Missing[] => [
  ...(m.cnic ? [] : (["cnic"] as const)),
  ...(m.emergencyName && m.emergencyPhone ? [] : (["emergency"] as const)),
];

/** Days left on a contract from today; null when there is no contract end. */
export const contractDaysLeft = (m: Pick<StaffMember, "contractEndsOn">) =>
  m.contractEndsOn ? daysBetween(TODAY, m.contractEndsOn) : null;

export const monthOf = (date: string) => date.slice(0, 7);

/** The first day of the April-to-March year a date falls in, for leave balances. */
export const yearStartOf = (date: string) => {
  const y = Number(date.slice(0, 4));
  return `${Number(date.slice(5, 7)) >= 4 ? y : y - 1}-04-01`;
};

// Row shapes ---------------------------------------------------------------

export type StaffRow = {
  id: string;
  name: string;
  category: Category;
  designation: string;
  department: string;
  employmentType: EmploymentType;
  phone: string;
  joinedOn: string;
  contractEndsOn: string | null;
  contractDaysLeft: number | null;
  status: "active" | "former";
  endedOn: string | null;
  today: DayStatus | null;
  missing: Missing[];
  absences: number;
  lates: number;
  weeklyPeriods: number | null;
};

export type StaffSummary = {
  active: number;
  teachers: number;
  others: number;
  incomplete: number;
  contractsEnding: number;
  inToday: number;
  onLeave: number;
  absent: number;
  notMarked: number;
  /** Absent teachers whose periods today nobody covers. */
  uncovered: number;
  pendingLeave: number;
  students: number;
  studentsPerTeacher: number;
};

export type DayRow = {
  id: string;
  name: string;
  category: Category;
  designation: string;
  status: DayStatus;
  note: string | null;
  markedBy: string | null;
  markedAt: string | null;
  edited: boolean;
  /** For a teacher away that day: periods that weekday and how many have no cover. */
  periods: number;
  uncovered: number;
  coveredBy: string | null;
  leaveId: string | null;
};

export type DayView = {
  date: string;
  schoolDay: boolean;
  /** Why the date is not a school day. */
  closedFor: string | null;
  counts: Record<DayStatus, number> & { in: number; total: number };
  rows: DayRow[];
};

export type RegisterRow = {
  id: string;
  name: string;
  designation: string;
  /** One status per school day of the month, in order. */
  cells: (DayStatus | null)[];
  present: number;
  late: number;
  absent: number;
  leave: number;
};
export type RegisterView = {
  month: string;
  days: { date: string; day: number }[];
  rows: RegisterRow[];
};

export type Absentee = {
  id: string;
  name: string;
  designation: string;
  absences: number;
  lates: number;
  window: number;
};

export type LeaveBalance = {
  type: LeaveType;
  allowed: number | null;
  used: number;
  pending: number;
};

export type LeaveRow = LeaveRequest & {
  staffName: string;
  designation: string;
  /** Periods the person teaches on the days of the leave: what approving would leave uncovered. */
  uncoveredPeriods: number;
};

export type LeaveDetail = LeaveRow & {
  decidedByName: string | null;
  balance: LeaveBalance | null;
  /** Others in the same department on approved leave on those days. */
  clashes: { staffId: string; name: string; from: string; to: string }[];
  /** Per teaching day in the range: periods that would have no cover. */
  perDay: { date: string; periods: number }[];
  own: boolean;
};

export type Teaching = {
  weeklyPeriods: number;
  min: number;
  max: number;
  status: "under" | "ok" | "over" | "none";
  byDay: { day: string; periods: number }[];
  classTeacherOf: { id: string; label: string }[];
  lessons: {
    sectionId: string;
    label: string;
    subject: string;
    periods: number;
  }[];
};

export type EndImpact = {
  classTeacherOf: { id: string; label: string }[];
  sections: number;
  weeklyPeriods: number;
  pendingLeave: number;
  /** Their login will be turned off. */
  hasLogin: boolean;
};

export type YearSummary = {
  schoolDays: number;
  present: number;
  late: number;
  absent: number;
  leave: number;
  notMarked: number;
  rate: number | null;
};

export type Profile = {
  member: StaffMember;
  today: DayStatus | null;
  missing: Missing[];
  year: YearSummary;
  yearsOfService: number;
  coveredBy: string | null;
};
