// Constants and types the attendance page shares with the browser. No school data here.
import type { AttendanceStatus } from "./attendance-core.ts";

export {
  CORRECTION_WINDOW_DAYS,
  CUTOFF,
  CUTOFF_MINUTES,
  LOW_SECTION,
  LOW_STUDENT,
  STATUSES,
  STREAK_DAYS,
  type AttendanceStatus,
} from "./attendance-core.ts";

export const VIEWS = ["overview", "register"] as const;
export const RANGES = ["30d", "term", "year"] as const;
export const SECTION_FILTERS = ["all", "not-marked", "low"] as const;
export const SECTION_SORTS = ["section", "rate", "absent"] as const;
export const DIRS = ["asc", "desc"] as const;

export type Filters = {
  status: (typeof SECTION_FILTERS)[number];
  range: (typeof RANGES)[number];
  sort: (typeof SECTION_SORTS)[number];
  dir: (typeof DIRS)[number];
};

/** Who is looking. A teacher sees their own sections; a parent picks a child. */
export type Scope = {
  role: "owner" | "principal" | "teacher" | "accountant" | "student" | "parent";
  teacherId: string;
  studentId: string;
  guardianId: string;
};

export type DaySummary = {
  date: string;
  /** Why it is not a school day ("sunday" or a holiday's name), else null. */
  reason: string | null;
  rate: number | null;
  attended: number;
  marked: number;
  present: number;
  late: number;
  absent: number;
  leave: number;
  sectionsMarked: number;
  sectionsTotal: number;
};

export type SectionRow = {
  id: string;
  label: string;
  classId: string;
  teacherName: string | null;
  teacherPhone: string | null;
  strength: number;
  present: number;
  late: number;
  absent: number;
  leave: number;
  rate: number | null;
  status: "ok" | "low" | "notMarked";
  /** Share attended on each of the last 10 school days. */
  spark: number[];
  markedBy: string | null;
  markedAt: string | null;
};

export type NotMarkedRow = {
  id: string;
  label: string;
  teacherName: string | null;
  teacherPhone: string | null;
  overdue: boolean;
  /** Minutes since the cut-off, when overdue. */
  minutesLate: number;
};

export type AtRiskRow = {
  id: string;
  name: string;
  sectionLabel: string;
  absentDays: number;
  streak: number;
  percent: number | null;
  guardianName: string;
  guardianPhone: string;
};

export type RosterRow = {
  studentId: string;
  roll: string;
  name: string;
  status: AttendanceStatus;
  note: string;
  edited: boolean;
};

export type Roster = {
  sectionId: string;
  label: string;
  date: string;
  /** Why the day cannot be marked: not a school day, or in the future. */
  blocked: string | null;
  marked: boolean;
  markedBy: string | null;
  markedAt: string | null;
  /** The role may save or correct this day for this section. */
  editable: boolean;
  /** Corrections need a reason: the day is not today. */
  needsReason: boolean;
  rows: RosterRow[];
};

export type RegisterDay = { date: string; day: number; reason: string | null };
export type RegisterRow = {
  studentId: string;
  roll: string;
  name: string;
  /** One code per day of the month: null on a non-school or future day. */
  cells: (AttendanceStatus | null)[];
  present: number;
  absent: number;
  percent: number | null;
};
export type Register = {
  sectionId: string;
  label: string;
  month: string;
  teacherName: string | null;
  room: string;
  average: number | null;
  days: RegisterDay[];
  rows: RegisterRow[];
  /** Attended and counted students for each day. */
  totals: { attended: number; counted: number }[];
  editable: boolean;
};

export type MutationResult =
  | { ok: true }
  | {
      ok: false;
      error:
        | "notFound"
        | "invalid"
        | "forbidden"
        | "notSchoolDay"
        | "future"
        | "windowClosed"
        | "reasonRequired";
      detail?: string;
    };

export type SaveInput = {
  sectionId: string;
  date: string;
  records: { studentId: string; status: AttendanceStatus; note: string }[];
};
export type CorrectInput = {
  studentId: string;
  date: string;
  status: AttendanceStatus;
  note: string;
  reason: string;
};
