import type { SchoolBranding } from "./school-profile-shared.ts";
// Types and constants the exams pages share with the browser. No school data here.

export const EXAM_TYPES = [
  "monthly",
  "term",
  "practical",
  "dictation",
  "quiz",
] as const;
export type ExamType = (typeof EXAM_TYPES)[number];
export const EXAM_STATUSES = ["draft", "ready", "published"] as const;
export type ExamStatus = (typeof EXAM_STATUSES)[number];
export const TERMS = [1, 2] as const;
export type Term = (typeof TERMS)[number];
export const GRADES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
export const WINGS = ["primary", "middle", "secondary"] as const;
export type Wing = (typeof WINGS)[number];
/** Classes in each wing. */
export const WING_GRADES: Record<Wing, readonly number[]> = {
  primary: [1, 2, 3, 4, 5],
  middle: [6, 7, 8],
  secondary: [9, 10],
};

export const TABS = ["schedule", "marks", "results", "analysis"] as const;
export type Tab = (typeof TABS)[number];
export const SORTS = ["date", "name", "status", "progress", "result"] as const;
export type SortKey = (typeof SORTS)[number];
export const PAGE_SIZES = [10, 25, 50] as const;
export const DEFAULT_PAGE_SIZE = 10;

/** A Draft exam starting within this many days must have a complete schedule. */
export const WARNING_DAYS = 7;
/** Marks are overdue this many days after the last paper. */
export const OVERDUE_DAYS = 3;
/** A student who fails this many subjects needs attention. */
export const ATTENTION_FAILED_SUBJECTS = 2;
/** Exams starting within this many days are "upcoming". */
export const UPCOMING_DAYS = 14;
/** A section whose pass rate is this far below the exam's is flagged. */
export const LOW_SECTION_GAP = 0.05;
export const TOP_COUNT = 10;
/** Print more than this many pages and the office is asked to confirm. */
export const PRINT_WARN_AT = 100;
export const REASON_MIN = 5;
export const MAX_NAME = 80;

/** Grading settings, read-only here: their setup belongs to a later task. */
export const GRADING = {
  passPercent: 40,
  bands: [
    { grade: "A+", min: 90 },
    { grade: "A", min: 80 },
    { grade: "B", min: 70 },
    { grade: "C", min: 60 },
    { grade: "D", min: 50 },
    { grade: "E", min: 40 },
  ],
  failGrade: "F",
} as const;
export const GRADE_ORDER = ["A+", "A", "B", "C", "D", "E", "F"] as const;
export type GradeLetter = (typeof GRADE_ORDER)[number];

/** The letter for a percentage (0 to 100). Below the pass percentage is always F. */
export function gradeOf(percent: number): GradeLetter {
  if (percent < GRADING.passPercent) return GRADING.failGrade;
  return GRADING.bands.find((b) => percent >= b.min)?.grade ?? "F";
}

/** One decimal. */
export const round1 = (n: number) => Math.round(n * 10) / 10;
/** A mark from 0 to the paper total, with at most one decimal. */
export const isMark = (n: number, total: number) =>
  Number.isFinite(n) &&
  n >= 0 &&
  n <= total &&
  Math.abs(n * 10 - Math.round(n * 10)) < 1e-9;

// Records ----------------------------------------------------------------------

export type Exam = {
  id: string;
  name: string;
  type: ExamType;
  term: Term;
  /** Classes covered, as class numbers. */
  grades: number[];
  startDate: string;
  endDate: string;
  status: ExamStatus;
  publishedOn: string | null;
};

export type Paper = {
  id: string;
  examId: string;
  grade: number;
  subject: string;
  date: string;
  /** "HH:MM" */
  start: string;
  durationMin: number;
  totalMarks: number;
  passMarks: number;
};

export type ExamInput = {
  name: string;
  type: ExamType;
  term: Term;
  grades: number[];
  startDate: string;
  endDate: string;
  autoFill: boolean;
};

export type PaperInput = {
  grade: number;
  subject: string;
  date: string;
  start: string;
  durationMin: number;
  totalMarks: number;
  passMarks: number;
};

export type MarkEntry = { pupilId: string; marks: number | null };

export type SaveMarksInput = {
  examId: string;
  sectionId: string;
  subject: string;
  entries: MarkEntry[];
  /** Mark the subject-section complete (every student must be filled). */
  complete: boolean;
  /** Required for a correction after the exam is Ready to publish. */
  reason?: string;
};

export type ExamFilters = {
  status: ExamStatus | "all";
  type: ExamType | "all";
  term: Term | "all";
  grade: number | null;
  q: string;
  sort: SortKey;
  dir: "asc" | "desc";
  page: number;
  pageSize: number;
};

export const DEFAULT_FILTERS: ExamFilters = {
  status: "all",
  type: "all",
  term: "all",
  grade: null,
  q: "",
  sort: "date",
  dir: "desc",
  page: 1,
  pageSize: DEFAULT_PAGE_SIZE,
};

export type Page<T> = {
  rows: T[];
  total: number;
  page: number;
  pages: number;
  pageSize: number;
};

// Views ------------------------------------------------------------------------

export type ResultKind = "pass" | "fail" | "didNotAppear" | "pending";
export type Progress = { done: number; total: number };
export type PassFigure = {
  /** 0 to 1; null until there is a result. */
  rate: number | null;
  passed: number;
  appeared: number;
  provisional: boolean;
};

export type ExamRow = Exam & {
  papers: number;
  scheduleComplete: boolean;
  progress: Progress;
  result: PassFigure;
  /** Subject-sections the signed-in teacher still has to enter, when a teacher is looking. */
  mine: number | null;
  startsSoon: boolean;
  overdue: boolean;
  canDelete: boolean;
};

export type Summary = {
  ready: number;
  pending: { sections: number; teachers: number };
  upcoming: {
    count: number;
    next: { id: string; name: string; date: string } | null;
  };
  latest: {
    id: string;
    name: string;
    rate: number;
    passed: number;
    appeared: number;
  } | null;
};

export type AttentionItem =
  | { kind: "ready"; examId: string; name: string; startDate: string }
  | {
      kind: "overdue";
      examId: string;
      name: string;
      startDate: string;
      teachers: { id: string; name: string; pending: number }[];
    }
  | {
      kind: "schedule";
      examId: string;
      name: string;
      startDate: string;
      incompleteClasses: number;
    };

export type TrendGroup = "all" | Wing;
export type TrendPoint = {
  examId: string;
  name: string;
  date: string;
  passRate: number;
  average: number;
};
export type Trend = {
  points: TrendPoint[];
  /** Change since the previous point, in points of a percent. Null with fewer than two. */
  change: { passRate: number; average: number } | null;
};

export type ClassSchedule = {
  grade: number;
  papers: Paper[];
  /** Subjects the class has no paper for. */
  missing: string[];
};

export type ScheduleView = {
  exam: Exam;
  classes: ClassSchedule[];
  /** Classes whose every subject has a paper. */
  complete: number;
  /** Subjects of each covered class, for the paper form. */
  subjects: Record<number, string[]>;
  editable: boolean;
};

export type CellState = "none" | "notStarted" | "inProgress" | "complete";
export type MatrixCell = {
  subject: string;
  state: CellState;
  entered: number;
  total: number;
  teacherId: string;
  teacherName: string;
  updatedAt: string | null;
  /** The signed-in user may open the sheet to enter or correct. */
  mine: boolean;
};
export type MatrixRow = {
  sectionId: string;
  label: string;
  grade: number;
  cells: MatrixCell[];
};
export type TeacherPending = {
  id: string;
  name: string;
  pending: number;
  sections: string[];
};
export type MarksMatrix = {
  exam: Exam;
  subjects: string[];
  rows: MatrixRow[];
  teachers: TeacherPending[];
  progress: Progress;
};

export type SheetRow = {
  pupilId: string;
  name: string;
  roll: string;
  marks: number | null;
  absent: boolean;
  entered: boolean;
};
export type MarksSheet = {
  exam: Exam;
  sectionId: string;
  sectionLabel: string;
  subject: string;
  teacherId: string;
  teacherName: string;
  paper: Paper;
  rows: SheetRow[];
  complete: boolean;
  /** Edit rights: a teacher until Ready to publish, owner and principal always. */
  canEdit: boolean;
  /** A change now needs a reason: the exam is past Draft. */
  needsReason: boolean;
};

export type TabCell = {
  paperId: string;
  marks: number | null;
  absent: boolean;
  entered: boolean;
  pass: boolean;
};
export type TabRow = {
  pupilId: string;
  name: string;
  roll: string;
  cells: TabCell[];
  total: number;
  max: number;
  percent: number;
  grade: GradeLetter;
  positionSection: number | null;
  positionClass: number | null;
  result: ResultKind;
  missing: number;
  absentPapers: number;
  failedSubjects: number;
};
export type Tabulation = {
  exam: Exam;
  sectionId: string;
  sectionLabel: string;
  papers: Paper[];
  rows: TabRow[];
  missing: number;
  provisional: boolean;
  classTeacherId: string | null;
  classTeacherName: string | null;
  canEditRemarks: boolean;
  canPrint: boolean;
  remarks: Record<string, string>;
};

export type CardRow = {
  subject: string;
  total: number;
  passMarks: number;
  obtained: number | null;
  absent: boolean;
  percent: number | null;
  grade: GradeLetter | null;
  classAverage: number | null;
  pass: boolean;
};
export type ReportCard = {
  exam: Exam;
  school: SchoolBranding;
  pupil: {
    id: string;
    name: string;
    roll: string;
    sectionId: string;
    sectionLabel: string;
    guardianName: string;
  };
  rows: CardRow[];
  total: number;
  max: number;
  percent: number;
  grade: GradeLetter;
  positionSection: number | null;
  positionClass: number | null;
  sectionSize: number;
  classSize: number;
  result: ResultKind;
  attendance: {
    present: number;
    late: number;
    absent: number;
    leave: number;
    days: number;
  } | null;
  attendancePeriod: { from: string; to: string };
  remark: string | null;
  provisional: boolean;
  classTeacher: string | null;
};

export type SectionStat = {
  sectionId: string;
  label: string;
  grade: number;
  appeared: number;
  passed: number;
  rate: number;
  average: number;
  low: boolean;
};
export type SubjectStat = {
  subject: string;
  average: number;
  rate: number;
  highest: number;
  lowest: number;
  weak: boolean;
};
export type Performer = {
  pupilId: string;
  name: string;
  sectionLabel: string;
  percent: number;
  grade: GradeLetter;
  position: number;
};
export type AttentionStudent = {
  pupilId: string;
  name: string;
  sectionLabel: string;
  failed: string[];
  absentPapers: number;
  guardianName: string;
  guardianPhone: string;
};
export type Analysis = {
  exam: Exam;
  appeared: number;
  absent: number;
  passed: number;
  failed: number;
  passRate: number;
  average: number;
  grades: { grade: GradeLetter; count: number }[];
  sections: SectionStat[];
  subjects: SubjectStat[];
  top: { grade: number; performers: Performer[] }[];
  attention: AttentionStudent[];
  /** The previous exam of the same type, when there is one. */
  previous: {
    id: string;
    name: string;
    passRate: number;
    average: number;
  } | null;
  missing: number;
};

export type PublishCheck = {
  marks: { ok: boolean; missing: number };
  valid: { ok: boolean; invalid: number };
  grading: { ok: boolean };
  ok: boolean;
};

export type ChildResult = {
  exam: Exam;
  pupilId: string;
  pupilName: string;
  sectionLabel: string;
  percent: number;
  grade: GradeLetter;
  result: ResultKind;
  positionSection: number | null;
};

export type AuditEvent = {
  id: string;
  examId: string;
  at: string;
  by: string;
  action:
    | "marks"
    | "correct"
    | "ready"
    | "publish"
    | "unpublish"
    | "remark"
    | "schedule"
    | "update";
  detail: string;
  reason: string | null;
};

// Access ------------------------------------------------------------------------

export const EXAMS_PERMISSIONS = [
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
] as const;
export type ExamsPermission = (typeof EXAMS_PERMISSIONS)[number];

export type Actor = {
  role: "owner" | "principal" | "teacher" | "student" | "parent" | "accountant";
  /** Who is entering marks (a teacher's staff id). */
  staffId: string;
  /** For a student or parent, the children they may see; null for staff. */
  studentIds: string[] | null;
  can: (permission: ExamsPermission) => boolean;
};

export const EXAMS_ERROR_CODES = [
  "EXAMS_FORBIDDEN",
  "EXAMS_NOT_FOUND",
  "EXAMS_INVALID",
  "EXAMS_NAME_TAKEN",
  "EXAMS_DATE_NOT_SCHOOL_DAY",
  "EXAMS_DATE_ORDER",
  "EXAMS_PAPER_CLASH",
  "EXAMS_MARKS_RANGE",
  "EXAMS_LOCKED",
  "EXAMS_REASON_REQUIRED",
  "EXAMS_NOT_YOURS",
  "EXAMS_INCOMPLETE",
  "EXAMS_HAS_MARKS",
  "EXAMS_NOT_PUBLISHED",
  "EXAMS_BAD_STATE",
] as const;
export type ExamsErrorCode = (typeof EXAMS_ERROR_CODES)[number];

const STATUS: Record<ExamsErrorCode, number> = {
  EXAMS_FORBIDDEN: 403,
  EXAMS_NOT_FOUND: 404,
  EXAMS_INVALID: 422,
  EXAMS_NAME_TAKEN: 409,
  EXAMS_DATE_NOT_SCHOOL_DAY: 422,
  EXAMS_DATE_ORDER: 422,
  EXAMS_PAPER_CLASH: 409,
  EXAMS_MARKS_RANGE: 422,
  EXAMS_LOCKED: 409,
  EXAMS_REASON_REQUIRED: 422,
  EXAMS_NOT_YOURS: 403,
  EXAMS_INCOMPLETE: 409,
  EXAMS_HAS_MARKS: 409,
  EXAMS_NOT_PUBLISHED: 409,
  EXAMS_BAD_STATE: 409,
};

/** A refused call. It changes nothing (sideEffects "none"). */
export class ExamsError extends Error {
  code: ExamsErrorCode;
  status: number;
  detail: string;
  field: string | undefined;
  count: number | undefined;
  readonly sideEffects = "none";
  constructor(
    code: ExamsErrorCode,
    detail = "",
    extra: { field?: string; count?: number } = {},
  ) {
    super(code);
    this.code = code;
    this.status = STATUS[code];
    this.detail = detail;
    this.field = extra.field;
    this.count = extra.count;
  }
}

export type ExamsResult<T> =
  | { ok: true; value: T }
  | {
      ok: false;
      code: ExamsErrorCode;
      detail: string;
      field?: string;
      count?: number;
    };

/** Class numbers as ranges: [1, 2, 3, 6] becomes [[1, 3], [6, 6]]. */
export function gradeRanges(grades: readonly number[]) {
  const sorted = [...new Set(grades)].sort((a, b) => a - b);
  const out: [number, number][] = [];
  for (const g of sorted) {
    const last = out[out.length - 1];
    if (last && g === last[1] + 1) last[1] = g;
    else out.push([g, g]);
  }
  return out;
}
