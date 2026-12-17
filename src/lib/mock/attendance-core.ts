// Student attendance, derived from a seeded function of student and date, with an
// in-memory override map for edits and new markings. The school model, the
// dashboard, Classes, Students and the attendance page all read it.
import { schoolDaysBack } from "./calendar.ts";
import { rand } from "./random.ts";
import type { School, Student } from "./school.ts";
import { TODAY } from "./today.ts";

/** A section is low below this share attended. */
export const LOW_SECTION = 0.9;
/** A student is low below this share attended over the period. */
export const LOW_STUDENT = 0.75;
/** This many school days absent in a row is a streak. */
export const STREAK_DAYS = 3;
/** An unmarked section is "Overdue" after this time. */
export const CUTOFF = "09:30";
export const CUTOFF_MINUTES = 9 * 60 + 30;
/** A teacher may correct a record this many school days back (0 = today only). */
export const CORRECTION_WINDOW_DAYS = 0;

export const STATUSES = ["present", "absent", "late", "leave"] as const;
export type AttendanceStatus = (typeof STATUSES)[number];
/** Present and Late count as attended; Absent and Leave do not, and Leave is excused. */
export const attended = (s: AttendanceStatus) =>
  s === "present" || s === "late";

export type AttendanceStore = {
  overrides: Map<string, AttendanceStatus>;
  notes: Map<string, string>;
  edited: Set<string>;
  /** Who saved a section for a date, `${sectionId}|${date}`. */
  marks: Map<string, { by: string; at: string }>;
};
export const newAttendanceStore = (): AttendanceStore => ({
  overrides: new Map(),
  notes: new Map(),
  edited: new Set(),
  marks: new Map(),
});
export const recordKey = (studentId: string, date: string) =>
  `${studentId}|${date}`;

// Some sections are weaker on one weekday. It shows in the older months, and
// the last 30 school days keep their figures so the dashboard does not move.
const DIPS: Record<string, { weekday: number; delta: number }> = {
  "c-3-B": { weekday: 6, delta: 0.14 },
  "c-8-A": { weekday: 6, delta: 0.12 },
  "c-5-B": { weekday: 6, delta: 0.1 },
  "c-6-A": { weekday: 1, delta: 0.1 },
};

function biasOn(classId: string, base: number, date: string, d: number) {
  const dip = DIPS[classId];
  if (!dip || d >= 0) return base;
  return new Date(`${date}T12:00:00Z`).getUTCDay() === dip.weekday
    ? base - dip.delta
    : base;
}

/** The status the seeded function gives a student on a school day (index d, today = 29). */
export function baseStatus(
  index: number,
  d: number,
  bias: number,
): AttendanceStatus {
  if (rand(index, d, 15) < bias)
    return rand(index, d, 31) < 0.05 ? "late" : "present";
  return rand(index, d, 32) < 0.25 ? "leave" : "absent";
}

/** Whether a section's attendance is marked for a date. Past school days are; today is if it was saved. */
export function isMarked(s: School, classId: string, date: string) {
  const back = schoolDaysBack(date);
  if (back === null) return false;
  if (back > 0) return true;
  // Today is marked if it was saved; a later day (mock now) only if it was saved there.
  return back === 0
    ? s.classById.get(classId)!.attendanceMarked
    : s.attendance.marks.has(`${classId}|${date}`);
}

/** A student's status on a date, or null when it does not count: not a school day, before admission, or not marked yet. */
export function statusOn(
  s: School,
  st: Student,
  date: string,
): AttendanceStatus | null {
  const back = schoolDaysBack(date);
  if (back === null || date < st.admittedOn) return null;
  const cls = s.classById.get(st.classId)!;
  if (!isMarked(s, st.classId, date)) return null;
  const set = s.attendance.overrides.get(recordKey(st.id, date));
  if (set) return set;
  const d = 29 - back;
  return baseStatus(st.index, d, biasOn(cls.id, cls.attendanceBias, date, d));
}

const rosterCache = new WeakMap<
  School,
  { version: number; by: Map<string, Student[]> }
>();
/** The students of a section, in roll order. */
export function rosterOf(s: School, classId: string) {
  let c = rosterCache.get(s);
  if (!c || c.version !== s.version || c.by.size === 0) {
    const by = new Map<string, Student[]>();
    for (const st of s.students)
      by.set(st.classId, [...(by.get(st.classId) ?? []), st]);
    for (const list of by.values())
      list.sort((a, b) => a.roll.localeCompare(b.roll));
    c = { version: s.version, by };
    rosterCache.set(s, c);
  }
  return c.by.get(classId) ?? [];
}

export type DayCounts = {
  marked: boolean;
  /** Students counted that day: admitted by then. */
  strength: number;
  present: number;
  late: number;
  absent: number;
  leave: number;
};

export function sectionDay(
  s: School,
  classId: string,
  date: string,
): DayCounts {
  const counts: DayCounts = {
    marked: isMarked(s, classId, date),
    strength: 0,
    present: 0,
    late: 0,
    absent: 0,
    leave: 0,
  };
  if (!counts.marked) return counts;
  for (const st of rosterOf(s, classId)) {
    const status = statusOn(s, st, date);
    if (!status) continue;
    counts.strength++;
    counts[status]++;
  }
  return counts;
}

export const attendedOf = (c: DayCounts) => c.present + c.late;

/** True for a date that is today or earlier. */
export const isPastOrToday = (date: string) => date <= TODAY;
