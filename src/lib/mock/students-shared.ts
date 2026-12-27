// Constants and types the students pages share with the browser. No school data here.
import { TODAY } from "./today.ts";

/** Today in the mock school, as the default for date fields. */
export const TODAY_ISO = TODAY;

/** A student below this share of the last 30 school days present has low attendance. */
export const LOW_ATTENDANCE_PERCENT = 0.75;
/** This many school days absent in a row puts a student at risk. */
export const ABSENCE_STREAK = 3;
/** Dues older than this many days are over 30 or 90 days in the fees filter. */
export const OVERDUE_30 = 30;
export const OVERDUE_90 = 90;

export const PAGE_SIZES = [25, 50, 100] as const;
export const STATUS_FILTERS = ["active", "new", "withdrawn"] as const;
export const FEES_FILTERS = [
  "all",
  "dues",
  "over30",
  "over90",
  "clear",
] as const;
export const ATTENDANCE_FILTERS = [
  "all",
  "low",
  "streak",
  "absentToday",
] as const;
export const RECORD_FILTERS = ["all", "incomplete"] as const;
export const SORTS = [
  "name",
  "class",
  "dues",
  "attendance",
  "admitted",
] as const;
export const DIRS = ["asc", "desc"] as const;

export const WITHDRAWAL_REASONS = [
  "fees",
  "relocated",
  "otherSchool",
  "completed",
  "disciplinary",
  "other",
] as const;
export type WithdrawalReason = (typeof WITHDRAWAL_REASONS)[number];

export const RELATIONS = ["father", "mother", "guardian"] as const;
export type Relation = (typeof RELATIONS)[number];
export type Gender = "male" | "female";

/** Pakistani mobile numbers: 03XX-XXXXXXX. */
export const PHONE_PATTERN = /^03\d{2}-\d{7}$/;

export type Filters = {
  q: string;
  class: string;
  section: string;
  status: (typeof STATUS_FILTERS)[number];
  fees: (typeof FEES_FILTERS)[number];
  attendance: (typeof ATTENDANCE_FILTERS)[number];
  record: (typeof RECORD_FILTERS)[number];
  sort: (typeof SORTS)[number];
  dir: (typeof DIRS)[number];
  page: number;
  pageSize: (typeof PAGE_SIZES)[number];
};

export const DEFAULT_FILTERS: Filters = {
  q: "",
  class: "",
  section: "",
  status: "active",
  fees: "all",
  attendance: "all",
  record: "all",
  sort: "class",
  dir: "asc",
  page: 1,
  pageSize: 25,
};

/** Who is looking: owners see everyone, a teacher only students in their own sections. */
export type Scope = {
  role: "owner" | "principal" | "teacher" | "accountant" | "student" | "parent";
  teacherId: string;
};

export type DayStatus =
  "present" | "absent" | "late" | "leave" | "notMarked" | "none";

export type StudentRow = {
  id: string;
  admissionNo: string;
  name: string;
  gender: Gender;
  /** "Class 5-A" */
  sectionLabel: string;
  sectionId: string;
  classId: string;
  roll: string;
  guardianName: string;
  guardianPhone: string;
  /** Share present in the last 30 school days; null with no history. */
  attendance: number | null;
  today: DayStatus;
  streak: number;
  duesPaisa: number;
  overdueDays: number;
  status: "active" | "withdrawn";
  isNew: boolean;
  /** Missing a guardian phone or a date of birth. */
  incomplete: boolean;
  admittedOn: string;
};

export type GuardianView = {
  id: string;
  name: string;
  relation: Relation;
  phone: string;
  altPhone: string | null;
  cnic: string | null;
  primary: boolean;
};

export type SiblingView = {
  id: string;
  name: string;
  sectionLabel: string;
  status: "active" | "withdrawn";
};

export type StudentDetail = StudentRow & {
  dob: string | null;
  address: string;
  previousSchool: string | null;
  medicalNotes: string | null;
  bForm: string | null;
  guardians: GuardianView[];
  siblings: SiblingView[];
  withdrawal: { date: string; reason: WithdrawalReason; notes: string } | null;
  dues: { paisa: number; overdueDays: number };
};

export type SectionOption = {
  id: string;
  classId: string;
  label: string;
  capacity: number;
  strength: number;
  seatsLeft: number;
};

export type MutationResult =
  | { ok: true; id: string; duesPaisa?: number }
  | {
      ok: false;
      error:
        | "notFound"
        | "invalid"
        | "duplicate"
        | "rollTaken"
        | "phoneTaken"
        | "alreadyWithdrawn";
      detail?: string;
    };
