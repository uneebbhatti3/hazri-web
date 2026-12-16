// Constants and types the timetable page shares with the browser. No school data here.

/** A teacher below this many periods a week is under-used. */
export const WEEKLY_MIN = 16;
/** A teacher above this many periods a week is overloaded. */
export const WEEKLY_MAX = 24;
/** More periods than this in one day (substitutions included) is a heavy day. */
export const DAILY_MAX = 6;
/** The shortest period the bell schedule allows, in minutes. */
export const MIN_PERIOD_MINUTES = 20;

export const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat"] as const;
export type Day = (typeof DAYS)[number];
export const VIEWS = ["today", "section", "teacher"] as const;
export type View = (typeof VIEWS)[number];
export const ISSUE_KINDS = [
  "unassigned",
  "clash",
  "over",
  "under",
  "subject",
] as const;
export type IssueKind = (typeof ISSUE_KINDS)[number];

export type BellPeriod = {
  /** Lesson number, counted in order; null for a break. */
  number: number | null;
  start: string;
  end: string;
  type: "lesson" | "break";
};

export const toMinutes = (time: string) =>
  Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));

export type CellState =
  | "normal"
  | "substitute"
  | "awayUncovered"
  | "clash"
  | "unassigned"
  | "free"
  | "empty";

/** One cell of a board, already worked out on the server. */
export type Cell = {
  key: string;
  state: CellState;
  sectionId: string | null;
  /** "Class 5-A", for the dialogs. */
  sectionLabel: string | null;
  day: Day;
  /** Lesson number. */
  period: number;
  subject: string | null;
  teacherId: string | null;
  /** Short subject, e.g. "Math". */
  line1: string;
  /** Short teacher or section, e.g. "H. Ahmed". */
  line2: string;
  /** Spoken description: subject, teacher and state. */
  label: string;
  issues: IssueKind[];
};

export type BoardColumn = {
  id: string;
  /** Lesson number or day. */
  label: string;
  sub: string;
  kind: "lesson" | "break";
  /** The column for the current period or today. */
  current: boolean;
};

export type BoardRow = {
  id: string;
  label: string;
  /** Rows with the same group sit under one heading (the class). */
  group: string | null;
};

export type Board = {
  title: string;
  columns: BoardColumn[];
  rows: BoardRow[];
  /** cells[row][column]; null under a break column. */
  cells: (Cell | null)[][];
};

export type SlotTarget = {
  sectionId: string;
  day: Day;
  period: number;
};

export type MutationResult =
  | { ok: true }
  | {
      ok: false;
      error:
        | "notFound"
        | "invalid"
        | "teacherBusy"
        | "teacherAway"
        | "subjectNotInSection"
        | "overlap"
        | "order"
        | "tooShort"
        | "noLessons";
      /** For teacherBusy: the section the teacher is already teaching. */
      detail?: string;
    };
