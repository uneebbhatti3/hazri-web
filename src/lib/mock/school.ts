import {
  WITHDRAWAL_REASONS,
  type WithdrawalReason,
} from "./students-shared.ts";
export type { WithdrawalReason };

// The one mock source for the school: the dashboard and the classes page both read it. Every figure on the screen is
// derived from the model built here, so the cards cannot disagree.
// No imports: node:test runs this file directly (see school.test.ts).

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

import {
  attendedOf,
  newAttendanceStore,
  sectionDay,
} from "./attendance-core.ts";
import { lastSchoolDays } from "./calendar.ts";
import { isoDate, pad, rand } from "./random.ts";
import { core, isActive, pendingLeaveCount, statusOn } from "./staff-status.ts";
import { SNAPSHOT_AT, TODAY } from "./today.ts";
export { SNAPSHOT_AT, TODAY };
/** Monthly fee invoices fall due on this day of the month. */
const FEE_DUE_DAY = 10;
/** A class below this share present is flagged "Low". */
export const LOW_ATTENDANCE = 0.9;
/** Dues older than this many days need the owner's attention. */
export const OVERDUE_ATTENTION_DAYS = 30;

export const school = {
  name: "Al-Noor Grammar School",
  city: "Lahore",
} as const;

/** Unread notifications for the top bar, newest first. Times are school time. */
export const notifications: readonly {
  id: string;
  title: string;
  at: string;
  href: string;
}[] = [
  {
    id: "nt-7",
    title: "Attendance is not marked for 4-B and 7-A",
    at: "2026-12-12T09:30:00+05:00",
    href: "/attendance",
  },
  {
    id: "nt-6",
    title: "2 absent teachers have no substitute",
    at: "2026-12-12T09:12:00+05:00",
    href: "/staff",
  },
  {
    id: "nt-5",
    title: "3 staff leave requests are waiting for approval",
    at: "2026-12-12T08:50:00+05:00",
    href: "/staff",
  },
  {
    id: "nt-4",
    title: "Results for the November monthly test are ready to publish",
    at: "2026-12-11T16:20:00+05:00",
    href: "/exams",
  },
  {
    id: "nt-3",
    title: "December fee challans are pending for 9-B and 10-A",
    at: "2026-12-11T12:05:00+05:00",
    href: "/challans",
  },
  {
    id: "nt-2",
    title: "Fee payment received for Hira Khan, class 6-A",
    at: "2026-12-11T11:40:00+05:00",
    href: "/receipts",
  },
  {
    id: "nt-1",
    title: "Winter vacation notice was sent to parents and staff",
    at: "2026-12-10T14:00:00+05:00",
    href: "/notices",
  },
];

/** Academic years run April to March. The first entry is the current year. */
export const academicYears = [
  { id: "2026-27", startYear: 2026 },
  { id: "2025-26", startYear: 2025 },
] as const;
type AcademicYearId = (typeof academicYears)[number]["id"];
export const CURRENT_YEAR: AcademicYearId = "2026-27";

/** Term 1 is April to September, term 2 October to March. */
export function termOf(date: string) {
  const month = Number(date.slice(5, 7));
  return month >= 4 && month <= 9 ? 1 : 2;
}

/** Calendar year and month (1-12) of month `index` (0 = April) of an academic year. */
export function academicMonth(startYear: number, index: number) {
  const month = ((3 + index) % 12) + 1;
  return { year: index >= 9 ? startYear + 1 : startYear, month };
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

export { isoDate, pad, rand };
const dayNumber = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / 86_400_000;
const daysBetween = (from: string, to: string) =>
  dayNumber(to) - dayNumber(from);
const sum = <T>(items: readonly T[], f: (item: T) => number) =>
  items.reduce((n, item) => n + f(item), 0);

/** The `count` school days (no Sundays or holidays) ending today, oldest first. */
export const schoolDays = (count: number) => lastSchoolDays(count);
export const TREND_DAYS = 30;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type ClassRoom = {
  id: string;
  grade: number;
  name: string;
  /** Monthly fee, in paisa. */
  feePaisa: number;
  /** Whether this month's fee challans have been generated. */
  challanGenerated: boolean;
  /** Whether today's attendance has been marked. */
  attendanceMarked: boolean;
  /** Typical share of the class present on a day. */
  attendanceBias: number;
};

export type Student = {
  id: string;
  index: number;
  name: string;
  roll: string;
  classId: string;
  guardianPhone: string;
  /** Academic month the student joined in (0 = April). */
  joinedMonth: number;
  gender: "male" | "female";
  /** Date the student was admitted: a student counts for attendance only from then. */
  admittedOn: string;
};

type PaymentMethod = "cash" | "bank" | "wallet";

type Invoice = {
  studentId: string;
  /** 0 = April. */
  monthIndex: number;
  amountPaisa: number;
  dueOn: string;
  paidOn: string | null;
  paidAt: string | null;
  receipt: string | null;
  method: PaymentMethod | null;
};

type StaffRole = "teacher" | "accountant" | "admin" | "guard";
type StaffStatus = "present" | "leave" | "absent";
type StaffMember = {
  id: string;
  name: string;
  role: StaffRole;
  status: StaffStatus;
  /** For an absent teacher: who covers their classes, if anyone. */
  substitute: string | null;
};

export type ResultStatus = "draft" | "ready" | "published";
export type Exam = {
  id: string;
  name: string;
  grades: readonly [number, number];
  date: string;
  status: ResultStatus;
  appeared?: number;
  passed?: number;
};

type Notice = {
  id: string;
  title: string;
  audience: "everyone" | "parents" | "staff";
  sentOn: string;
};

// ---------------------------------------------------------------------------
// The school
// ---------------------------------------------------------------------------

const FIRST = [
  "Ayesha",
  "Ali",
  "Fatima",
  "Hamza",
  "Zainab",
  "Usman",
  "Maryam",
  "Bilal",
  "Hira",
  "Ahmed",
  "Iqra",
  "Saad",
  "Noor",
  "Hassan",
  "Amna",
  "Umar",
  "Mahnoor",
  "Talha",
  "Areeba",
  "Zain",
];
const LAST = [
  "Khan",
  "Ahmed",
  "Raza",
  "Siddiqui",
  "Malik",
  "Butt",
  "Chaudhry",
  "Qureshi",
  "Javed",
  "Iqbal",
  "Sheikh",
  "Rauf",
  "Akram",
  "Anwar",
  "Mirza",
];
/** The first names alternate girl, boy in FIRST, so the first name gives the gender. */
export const genderOfName = (name: string): "male" | "female" =>
  FIRST.indexOf(name.split(" ")[0]!) % 2 === 0 ? "female" : "male";
const nameOf = (a: number, b: number) =>
  `${FIRST[a % FIRST.length]} ${LAST[b % LAST.length]}`;

/** Classes whose challans for the current month are not generated yet. */
const CHALLANS_PENDING = new Set(["9-B", "10-A"]);
/** Classes whose attendance is not marked yet today. */
const ATTENDANCE_PENDING = new Set(["4-B", "7-A"]);
/** Classes with weaker attendance. */
const ATTENDANCE_BIAS: Record<string, number> = { "8-A": 0.84, "3-B": 0.87 };

export type Withdrawal = {
  id: string;
  /** The withdrawn student's id (they are no longer in `students`). */
  studentId: string;
  date: string;
  reason: WithdrawalReason;
  notes: string;
};

/** Students withdrawn this academic year, by calendar month (April to November), plus 5 in December. */
const EARLIER_WITHDRAWALS = [3, 4, 2, 5, 6, 4, 5, 4];

function buildWithdrawals(
  startYear: number,
  currentMonth: number,
): Withdrawal[] {
  const out: Withdrawal[] = [];
  const add = (month: number, year: number, count: number) => {
    for (let n = 0; n < count; n++) {
      // Three of November's withdrawals fall after the November monthly test (24 Nov), which
      // is how the 618 students who sat it are accounted for.
      const late = month === 11 && n < 3;
      const day = late
        ? 24 + n
        : 1 + Math.floor(rand(month, n, 61) * (month === 12 ? 11 : 27));
      const r = rand(month, n, 62);
      out.push({
        id: `w-${pad(out.length + 1, 3)}`,
        studentId: `x-${pad(out.length + 1, 3)}`,
        date: isoDate(year, month, day),
        reason: WITHDRAWAL_REASONS[Math.floor(r * 5.99)]!,
        notes: "",
      });
    }
  };
  EARLIER_WITHDRAWALS.forEach((count, i) => {
    const { year, month } = academicMonth(startYear, i);
    add(month, year, count);
  });
  const now = academicMonth(startYear, currentMonth);
  add(now.month, now.year, 5);
  return out;
}

function buildClasses(): ClassRoom[] {
  return Array.from({ length: 20 }, (_, i) => {
    const grade = Math.floor(i / 2) + 1;
    const name = `${grade}-${i % 2 === 0 ? "A" : "B"}`;
    return {
      id: `c-${name}`,
      grade,
      name,
      feePaisa: (1400 + grade * 100) * 100,
      challanGenerated: !CHALLANS_PENDING.has(name),
      attendanceMarked: !ATTENDANCE_PENDING.has(name),
      attendanceBias: ATTENDANCE_BIAS[name] ?? 0.95,
    };
  });
}

/** When a student was admitted: this month, earlier this academic year (April to early November), or before. */
function admissionDate(index: number, newThisMonth: boolean) {
  if (newThisMonth)
    return isoDate(2026, 12, 1 + Math.floor(rand(index, 71) * 11));
  if (rand(index, 70) < 0.035) {
    const m = Math.floor(rand(index, 72) * 8);
    const { year, month } = academicMonth(academicYears[0].startYear, m);
    // Nothing is admitted inside the 30-day window except this month's students, so the dashboard's figures hold.
    const last = m === 7 ? 6 : 26;
    return isoDate(year, month, 1 + Math.floor(rand(index, 73) * last));
  }
  return isoDate(
    2020 + Math.floor(rand(index, 74) * 6),
    4 + Math.floor(rand(index, 75) * 3),
    1 + Math.floor(rand(index, 76) * 26),
  );
}

function buildStudents(classes: ClassRoom[], currentMonth: number) {
  const students: Student[] = [];
  classes.forEach((c, ci) => {
    const strength = 56 + Math.floor(rand(ci, 1) * 10);
    for (let k = 1; k <= strength; k++) {
      const index = students.length;
      const first = Math.floor(rand(index, 3) * 1000);
      students.push({
        id: `s-${pad(index + 1, 4)}`,
        index,
        // The names alternate girl, boy in FIRST, so the first name gives the gender.
        gender: (first % FIRST.length) % 2 === 0 ? "female" : "male",
        name: nameOf(first, Math.floor(rand(index, 4) * 1000)),
        roll: pad(k, 3),
        classId: c.id,
        // Reserved-looking numbers, not real subscribers.
        guardianPhone: `0300-0000${pad(index % 1000, 3)}`,
        joinedMonth: rand(index, 2) < 0.015 ? currentMonth : 0,
        admittedOn: admissionDate(index, rand(index, 2) < 0.015),
      });
    }
  });
  return students;
}

function methodOf(r: number): PaymentMethod {
  if (r < 0.55) return "cash";
  return r < 0.8 ? "bank" : "wallet";
}

/**
 * One invoice per student per month, from April to `lastMonth`. Most families
 * pay every month, some are a month or two behind, and a few have not paid for
 * several months. `partialMonth` is the current month: partly collected, and
 * not billed for classes whose challans are pending.
 */
function buildInvoices(
  students: readonly Student[],
  classById: ReadonlyMap<string, ClassRoom>,
  startYear: number,
  lastMonth: number,
  partialMonth: number | null,
) {
  const invoices: Invoice[] = [];
  const today = Number(TODAY.slice(8));
  for (const s of students) {
    const c = classById.get(s.classId)!;
    const profile = rand(s.index, startYear, 5);
    const chronicFrom = 3 + Math.floor(rand(s.index, 6) * 5);
    for (let m = s.joinedMonth; m <= lastMonth; m++) {
      if (m === partialMonth && !c.challanGenerated) continue;
      const { year, month } = academicMonth(startYear, m);
      let paid: boolean;
      if (m === partialMonth)
        paid = profile < 0.84 && rand(s.index, m, 7) < 0.62;
      else if (profile < 0.84) paid = true;
      else if (profile < 0.95)
        paid = m < lastMonth - 1 || rand(s.index, m, 8) < 0.4;
      else paid = m < chronicFrom;

      const day =
        1 + Math.floor(rand(s.index, m, 9) * (m === partialMonth ? today : 26));
      const paidOn = paid ? isoDate(year, month, day) : null;
      const time = `${pad(8 + Math.floor(rand(s.index, m, 10) * 7))}:${pad(Math.floor(rand(s.index, m, 11) * 60))}`;
      invoices.push({
        studentId: s.id,
        monthIndex: m,
        amountPaisa: c.feePaisa,
        dueOn: isoDate(year, month, FEE_DUE_DAY),
        paidOn,
        paidAt: paidOn ? `${paidOn}T${time}:00+05:00` : null,
        receipt: null,
        method: paid ? methodOf(rand(s.index, m, 12)) : null,
      });
    }
  }
  // Receipt numbers follow payment order.
  invoices
    .filter((i) => i.paidAt)
    .sort((a, b) => (a.paidAt! < b.paidAt! ? -1 : 1))
    .forEach((i, n) => {
      i.receipt = `${String(startYear).slice(2)}-${pad(n + 1, 5)}`;
    });
  return invoices;
}

const STAFF_ROSTER: readonly Omit<StaffMember, "status" | "substitute">[] = [
  ...Array.from({ length: 46 }, (_, i) => ({
    id: `t-${pad(i + 1)}`,
    name: nameOf(i * 7 + 2, i * 5 + 1),
    role: "teacher" as const,
  })),
  { id: "a-01", name: "Kamran Butt", role: "accountant" },
  { id: "a-02", name: "Saima Rauf", role: "accountant" },
  ...Array.from({ length: 8 }, (_, i) => ({
    id: `o-${pad(i + 1)}`,
    name: nameOf(i * 3 + 1, i * 4 + 2),
    role: "admin" as const,
  })),
  ...Array.from({ length: 4 }, (_, i) => ({
    id: `g-${pad(i + 1)}`,
    name: nameOf(i * 9 + 3, i * 2 + 7),
    role: "guard" as const,
  })),
];

/** The exams the dashboard first shows. exams.ts replaces them with its own view once it is loaded (see examsNow). */
const seedExams: readonly Exam[] = [
  {
    id: "e-21",
    name: "November monthly test",
    grades: [6, 10],
    date: "2026-11-24",
    status: "published",
    appeared: 618,
    passed: 562,
  },
  {
    id: "e-22",
    name: "November monthly test",
    grades: [1, 5],
    date: "2026-11-25",
    status: "ready",
  },
  {
    id: "e-23",
    name: "Science practical",
    grades: [9, 10],
    date: "2026-12-05",
    status: "ready",
  },
  {
    id: "e-24",
    name: "Second term examination",
    grades: [1, 10],
    date: "2026-12-15",
    status: "draft",
  },
  {
    id: "e-25",
    name: "Urdu dictation",
    grades: [1, 3],
    date: "2026-12-17",
    status: "draft",
  },
];

type ExamsView = { list: readonly Exam[]; days: readonly string[] };
const examsView = () =>
  (
    globalThis as unknown as { __hazriExamsView?: () => ExamsView }
  ).__hazriExamsView?.();
/** The exams on the dashboard: derived from src/lib/mock/exams.ts, which owns them. */
export const examsNow = (): readonly Exam[] => examsView()?.list ?? seedExams;
/** Days with a paper, for the calendar. */
export const examDaysNow = (): readonly string[] =>
  examsView()?.days ?? seedExams.map((e) => e.date);

export const notices: readonly Notice[] = [
  {
    id: "n-142",
    title: "Winter vacation from 22 December to 2 January",
    audience: "everyone",
    sentOn: "2026-12-10",
  },
  {
    id: "n-141",
    title: "Second term date sheet for classes 6 to 10",
    audience: "parents",
    sentOn: "2026-12-08",
  },
  {
    id: "n-140",
    title: "Staff meeting on Friday after school",
    audience: "staff",
    sentOn: "2026-12-04",
  },
  {
    id: "n-139",
    title: "December fee challans issued",
    audience: "parents",
    sentOn: "2026-12-01",
  },
  {
    id: "n-138",
    title: "Parent-teacher meeting for classes 1 to 5",
    audience: "parents",
    sentOn: "2026-11-28",
  },
];

export function buildSchool() {
  const [current, previous] = academicYears;
  const classes = buildClasses();
  const classById = new Map(classes.map((c) => [c.id, c]));
  const month = Number(TODAY.slice(5, 7));
  const currentMonth = (month + 8) % 12; // April = 0
  const students = buildStudents(classes, currentMonth);
  const invoices = buildInvoices(
    students,
    classById,
    current.startYear,
    currentMonth,
    currentMonth,
  );
  // Last year is fully billed. Its leftover balances are not part of this year's dues.
  const previousInvoices = buildInvoices(
    students.map((s) => ({ ...s, joinedMonth: 0 })),
    classById,
    previous.startYear,
    11,
    null,
  );
  // A person's status today is read live from the staff source, so a change there shows everywhere.
  const staff: StaffMember[] = STAFF_ROSTER.map((m) =>
    Object.defineProperty({ ...m, substitute: null } as StaffMember, "status", {
      enumerable: true,
      get: (): StaffStatus => {
        const s = statusOn(m.id, TODAY);
        return s === "leave" || s === "absent" ? s : "present";
      },
    }),
  );
  return {
    classes,
    classById,
    students,
    invoices,
    previousInvoices,
    currentMonth,
    staff,
    withdrawals: buildWithdrawals(current.startYear, currentMonth),
    attendance: newAttendanceStore(),
    /** Bumped whenever a student is admitted, moved or withdrawn, so derived figures are rebuilt. */
    version: 0,
  };
}

export type School = ReturnType<typeof buildSchool>;

// One school for the whole server, shared by every page and action. A dev
// server keeps it across hot reloads, so it is rebuilt when its shape changes.
const shared = globalThis as unknown as { __hazriSchool?: School };
export const getSchool = () =>
  (shared.__hazriSchool = shared.__hazriSchool?.attendance
    ? shared.__hazriSchool
    : buildSchool());

// ---------------------------------------------------------------------------
// Derived figures
// ---------------------------------------------------------------------------

/** Billed, collected and outstanding per academic month. Future months are null. */
export function feeMonths(s: School, yearId: AcademicYearId) {
  const isCurrent = yearId === CURRENT_YEAR;
  const invoices = isCurrent ? s.invoices : s.previousInvoices;
  const startYear = academicYears.find((y) => y.id === yearId)!.startYear;
  return Array.from({ length: 12 }, (_, m) => {
    const { year, month } = academicMonth(startYear, m);
    if (isCurrent && m > s.currentMonth) {
      return {
        year,
        month,
        billedPaisa: null,
        collectedPaisa: null,
        outstandingPaisa: null,
        monthToDate: false,
      };
    }
    const rows = invoices.filter((i) => i.monthIndex === m);
    const billedPaisa = sum(rows, (i) => i.amountPaisa);
    const collectedPaisa = sum(rows, (i) => (i.paidOn ? i.amountPaisa : 0));
    return {
      year,
      month,
      billedPaisa,
      collectedPaisa,
      outstandingPaisa: billedPaisa - collectedPaisa,
      monthToDate: isCurrent && m === s.currentMonth,
    };
  });
}

/** Every student with an unpaid balance this academic year, largest first. */
export function dues(s: School) {
  const unpaid = new Map<string, Invoice[]>();
  for (const i of s.invoices) {
    if (i.paidOn) continue;
    unpaid.set(i.studentId, [...(unpaid.get(i.studentId) ?? []), i]);
  }
  return s.students
    .filter((st) => unpaid.has(st.id))
    .map((st) => {
      const rows = unpaid.get(st.id)!;
      const oldest = rows.reduce((a, b) => (a.dueOn < b.dueOn ? a : b));
      return {
        id: st.id,
        name: st.name,
        roll: st.roll,
        className: s.classById.get(st.classId)!.name,
        guardianPhone: st.guardianPhone,
        months: rows.length,
        paisa: sum(rows, (i) => i.amountPaisa),
        overdueDays: Math.max(0, daysBetween(oldest.dueOn, TODAY)),
      };
    })
    .sort((a, b) => b.paisa - a.paisa || b.overdueDays - a.overdueDays);
}

const AGING_BUCKETS = [
  { id: "0-30", min: 0, max: 30 },
  { id: "31-60", min: 31, max: 60 },
  { id: "61-90", min: 61, max: 90 },
  { id: "90+", min: 91, max: Infinity },
] as const;

/** Students with dues, grouped by how overdue their oldest unpaid invoice is. */
export function aging(s: School) {
  const all = dues(s);
  return AGING_BUCKETS.map((b) => {
    const rows = all.filter(
      (d) => d.overdueDays >= b.min && d.overdueDays <= b.max,
    );
    return { id: b.id, count: rows.length, paisa: sum(rows, (d) => d.paisa) };
  });
}

/** Payments received this year, newest first. */
export function payments(s: School) {
  const studentById = new Map(s.students.map((st) => [st.id, st]));
  return s.invoices
    .filter((i) => i.paidAt)
    .sort((a, b) => (a.paidAt! < b.paidAt! ? 1 : -1))
    .map((i) => {
      const st = studentById.get(i.studentId)!;
      return {
        receipt: i.receipt!,
        student: st.name,
        className: s.classById.get(st.classId)!.name,
        paisa: i.amountPaisa,
        method: i.method!,
        paidAt: i.paidAt!,
      };
    });
}

/** Today's attendance per class. Unmarked classes have no counts yet. */
export function classAttendance(s: School) {
  return s.classes.map((c) => {
    const d = sectionDay(s, c.id, TODAY);
    return d.marked
      ? {
          id: c.id,
          name: c.name,
          strength: d.strength,
          marked: true as const,
          present: attendedOf(d),
        }
      : {
          id: c.id,
          name: c.name,
          strength: s.students.filter((st) => st.classId === c.id).length,
          marked: false as const,
          present: 0,
        };
  });
}

/** School-wide share attended for the last 30 school days, oldest first. Today counts marked classes only. */
export function attendanceTrend(s: School) {
  return schoolDays(TREND_DAYS).map((date) => {
    let attended = 0;
    let counted = 0;
    for (const c of s.classes) {
      const d = sectionDay(s, c.id, date);
      attended += attendedOf(d);
      counted += d.strength;
    }
    return { date, rate: counted ? attended / counted : 0 };
  });
}

/** Share attended on each of the last 30 school days for one class, oldest first. */
export function classTrend(s: School, classId: string) {
  return schoolDays(TREND_DAYS).map((date) => {
    const d = sectionDay(s, classId, date);
    return { date, rate: d.strength ? attendedOf(d) / d.strength : 0 };
  });
}

/** Staff counts and who is away, with substitutes for absent teachers. */
/** Who covers an away teacher today, as the timetable sees it. */
export type Cover = (teacherId: string) => {
  /** Whoever covers the teacher's periods (the first, when several do). */
  by: string | null;
  /** True when the teacher has no periods today, or every one is covered. */
  complete: boolean;
};

export function staffToday(s: School, cover?: Cover) {
  const nameById = new Map(s.staff.map((m) => [m.id, m.name]));
  const roster = s.staff.filter((m) => isActive(m.id));
  const added = [...core().joined.keys()].filter(isActive);
  const addedNow = added.map((id) => statusOn(id, TODAY));
  const away = roster
    .filter((m) => m.status !== "present")
    .map((m) => {
      const c = cover?.(m.id);
      return {
        ...m,
        substitute: c?.by ?? m.substitute,
        substituteName: nameById.get(c?.by ?? m.substitute ?? "") ?? null,
        covered: c ? c.complete : Boolean(m.substitute),
      };
    });
  return {
    total: roster.length + added.length,
    present:
      roster.filter((m) => m.status === "present").length +
      addedNow.filter((x) => x === "present" || x === "late").length,
    leave:
      roster.filter((m) => m.status === "leave").length +
      addedNow.filter((x) => x === "leave").length,
    absent:
      roster.filter((m) => m.status === "absent").length +
      addedNow.filter((x) => x === "absent").length,
    away,
    pendingLeave: pendingLeaveCount(),
    uncovered: away.filter(
      (m) => m.role === "teacher" && m.status === "absent" && !m.covered,
    ).length,
  };
}

/** The four headline figures, each with its comparison. */
export function kpis(s: School) {
  const joined = s.students.filter(
    (st) => st.joinedMonth === s.currentMonth,
  ).length;
  const withdrawn = s.withdrawals.filter(
    (w) => w.date.slice(0, 7) === TODAY.slice(0, 7),
  ).length;
  const marked = classAttendance(s).filter((c) => c.marked);
  const present = sum(marked, (c) => c.present);
  const strength = sum(marked, (c) => c.strength);
  const trend = attendanceTrend(s);

  const day = Number(TODAY.slice(8));
  const collectedByDay = (m: number) =>
    sum(
      s.invoices.filter(
        (i) =>
          i.monthIndex === m && i.paidOn && Number(i.paidOn.slice(8)) <= day,
      ),
      (i) => i.amountPaisa,
    );

  const all = dues(s);
  return {
    students: {
      enrolled: s.students.length,
      joined,
      withdrawn,
      change: joined - withdrawn,
    },
    attendance: {
      present,
      strength,
      rate: present / strength,
      yesterday: trend[TREND_DAYS - 2]!.rate,
    },
    collected: {
      paisa: collectedByDay(s.currentMonth),
      lastMonthSamePeriod: collectedByDay(s.currentMonth - 1),
    },
    outstanding: {
      paisa: sum(all, (d) => d.paisa),
      students: all.length,
      // Balance at the end of last month: unpaid invoices of earlier months.
      lastMonth: sum(
        s.invoices.filter((i) => i.monthIndex < s.currentMonth && !i.paidOn),
        (i) => i.amountPaisa,
      ),
    },
  };
}

/** People and classes at the school, for the overview cards. */
export function headcount(s: School) {
  const roster = s.staff.filter((m) => isActive(m.id));
  const joined = [...core().joined.entries()].filter(([id]) => isActive(id));
  const teachers =
    roster.filter((m) => m.role === "teacher").length +
    joined.filter(([, j]) => j.teacher).length;
  return {
    students: s.students.length,
    teachers,
    staff: roster.length + joined.length - teachers,
    classes: s.classes.length,
  };
}

/** Items the owner should act on, each with its count. */
export function needsAttention(s: School, cover?: Cover) {
  const staff = staffToday(s, cover);
  return {
    attendanceNotMarked: s.classes.filter((c) => !c.attendanceMarked).length,
    teachersUncovered: staff.uncovered,
    duesOverdue: dues(s).filter((d) => d.overdueDays > OVERDUE_ATTENTION_DAYS)
      .length,
    challansPending: s.classes.filter((c) => !c.challanGenerated).length,
    resultsReady: examsNow().filter((e) => e.status === "ready").length,
    leaveRequests: staff.pendingLeave,
  };
}
