// Async access to the school model. Cards call these, never the model directly,
// so swapping in the API later changes only this file.
import {
  academicYears,
  aging,
  attendanceTrend,
  buildSchool,
  classAttendance,
  CURRENT_YEAR,
  dues,
  exams,
  feeMonths,
  headcount,
  kpis,
  needsAttention,
  notices,
  notifications,
  payments,
  school,
  SNAPSHOT_AT,
  staffToday,
  termOf,
  TODAY,
  type School,
} from "@/lib/mock/school";
import { coverFor } from "@/lib/mock/timetable";

let model: School | undefined;

async function load<T>(pick: (s: School) => T): Promise<T> {
  model ??= buildSchool();
  return pick(model);
}

/** School name and city for the shell. Not delayed: the sidebar always needs it. */
export async function getSchoolProfile() {
  return { name: school.name, city: school.city };
}

export const getSnapshot = () =>
  load(() => ({ today: TODAY, snapshotAt: SNAPSHOT_AT }));

export const getTerm = () =>
  load(() => ({ year: CURRENT_YEAR, term: termOf(TODAY) }));

export const getNotifications = () => load(() => notifications);

export const getKpis = () => load(kpis);

export const getHeadcount = () => load(headcount);

export const getNeedsAttention = () => load((s) => needsAttention(s, coverFor));

export const getFeeCollection = () =>
  load((s) => ({
    current: CURRENT_YEAR,
    years: academicYears.map((y) => ({ id: y.id, months: feeMonths(s, y.id) })),
  }));

export const getDues = () => load((s) => ({ rows: dues(s), aging: aging(s) }));

export const getRecentPayments = (count: number) =>
  load((s) => payments(s).slice(0, count));

export const getAttendanceTrend = () => load(attendanceTrend);

export const getClassAttendance = () => load(classAttendance);

export const getStaffToday = () => load((s) => staffToday(s, coverFor));

export const getExams = () => load(() => exams);

export const getNotices = () => load(() => notices);
