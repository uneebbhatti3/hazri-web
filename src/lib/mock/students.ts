// Students for the owner and the office. Built on the shared school (students,
// invoices, attendance) and the Classes mock, so every figure agrees across
// pages. Admitting, moving or withdrawing changes the shared school, so the
// dashboard and the Classes page follow. The API replaces this file; see
// docs/mock-contract-students.md.
import { peekSections, peekSubjects } from "./classes.ts";
import type { SectionView } from "./classes-shared.ts";
import {
  academicMonth,
  academicYears,
  dues,
  getSchool,
  isoDate,
  pad,
  rand,
  schoolDays,
  TODAY,
  TREND_DAYS,
  type School,
  type Student,
} from "./school.ts";
import {
  ABSENCE_STREAK,
  LOW_ATTENDANCE_PERCENT,
  OVERDUE_30,
  OVERDUE_90,
  PHONE_PATTERN,
  type DayStatus,
  type Filters,
  type Gender,
  type GuardianView,
  type MutationResult,
  type Relation,
  type Scope,
  type SectionOption,
  type SiblingView,
  type StudentDetail,
  type StudentRow,
  type WithdrawalReason,
} from "./students-shared.ts";

export * from "./students-shared.ts";

// ---------------------------------------------------------------------------
// Records the school model does not hold
// ---------------------------------------------------------------------------

type Profile = {
  id: string;
  admissionNo: string;
  gender: Gender;
  dob: string | null;
  admittedOn: string;
  address: string;
  previousSchool: string | null;
  medicalNotes: string | null;
  bForm: string | null;
  /** Primary guardian first. */
  guardianIds: string[];
};
type Guardian = {
  id: string;
  name: string;
  relation: Relation;
  phone: string;
  altPhone: string | null;
  cnic: string | null;
};
/** A student who has left: not in the school's active students. */
type Former = {
  id: string;
  name: string;
  sectionId: string;
  roll: string;
  withdrawal: { date: string; reason: WithdrawalReason; notes: string };
};

/** 0 absent, 1 present, 2 late, 3 not marked, one per school day, oldest first. */
type Days = Uint8Array;

type Store = {
  /** The school these records were built for. */
  school: School;
  profiles: Map<string, Profile>;
  guardians: Map<string, Guardian>;
  former: Map<string, Former>;
  attendance: Map<string, Days>;
  facts?: { version: number; map: Map<string, Facts> };
  nextAdmission: number;
  nextGuardian: number;
};
type Facts = {
  attendance: number | null;
  today: DayStatus;
  streak: number;
  duesPaisa: number;
  overdueDays: number;
};

const MALE = [
  "Ali",
  "Hamza",
  "Usman",
  "Bilal",
  "Ahmed",
  "Saad",
  "Hassan",
  "Umar",
  "Talha",
  "Zain",
];
const FEMALE = [
  "Ayesha",
  "Fatima",
  "Zainab",
  "Maryam",
  "Hira",
  "Iqra",
  "Noor",
  "Amna",
  "Mahnoor",
  "Areeba",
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
const AREAS = [
  "Model Town",
  "Johar Town",
  "Gulberg",
  "Samanabad",
  "Garden Town",
  "Wapda Town",
  "Township",
  "Shadman",
];
const SCHOOLS = [
  "City Public School",
  "Beaconhouse",
  "Allied Grammar School",
  "Iqra Model School",
  "Government Primary School",
  "Crescent School",
];
const MEDICAL = [
  "Asthma",
  "Peanut allergy",
  "Needs glasses",
  "Diabetes (type 1)",
  "Hearing aid",
];
const MARKS_SUBJECTS = [
  "Urdu",
  "English",
  "Mathematics",
  "Science",
  "Islamiat",
  "Social Studies",
];

const pick = <T>(list: readonly T[], r: number) =>
  list[Math.floor(r * list.length) % list.length]!;
const lastName = (name: string) => name.split(" ").slice(-1)[0] ?? "";
const gradeOf = (classId: string) => Number(classId.split("-")[1]);

const phoneOf = (n: number) => `0300-${pad(n, 7)}`;

/** Deterministic records for everyone in the school. */
function seed(): Store {
  const school = getSchool();
  const store: Store = {
    school,
    profiles: new Map(),
    guardians: new Map(),
    former: new Map(),
    attendance: new Map(),
    nextAdmission: 0,
    nextGuardian: 0,
  };
  const academicStart = academicYears[0].startYear;

  // Families: about 18% of guardians have two or three children at school.
  const order = [...school.students].sort(
    (a, b) => rand(a.index, 80) - rand(b.index, 80),
  );
  let cursor = 0;
  while (cursor < order.length) {
    const r = rand(cursor, 81);
    const size = Math.min(
      r < 0.82 ? 1 : r < 0.965 ? 2 : 3,
      order.length - cursor,
    );
    const family = order.slice(cursor, cursor + size);
    cursor += size;
    const n = store.nextGuardian++;
    const gid = `g-${pad(n + 1, 4)}`;
    const surname = lastName(family[0]!.name);
    const rel = rand(n, 82);
    const relation: Relation =
      rel < 0.72 ? "father" : rel < 0.92 ? "mother" : "guardian";
    const noPhone = rand(n, 83) < 0.03;
    const phone = noPhone ? "" : phoneOf(n);
    store.guardians.set(gid, {
      id: gid,
      name: `${pick(relation === "mother" ? FEMALE : MALE, rand(n, 84))} ${surname}`,
      relation,
      phone,
      altPhone: rand(n, 85) < 0.3 ? phoneOf(n + 5000) : null,
      cnic: rand(n, 86) < 0.5 ? `00000-${pad(n, 7)}-1` : null,
    });
    const second = rand(n, 87) < 0.4;
    let sid: string | null = null;
    if (second) {
      sid = `g-${pad(store.nextGuardian + 5000, 4)}`;
      store.guardians.set(sid, {
        id: sid,
        name: `${pick(relation === "mother" ? MALE : FEMALE, rand(n, 88))} ${surname}`,
        relation: relation === "mother" ? "father" : "mother",
        phone: rand(n, 89) < 0.6 ? phoneOf(n + 9000) : "",
        altPhone: null,
        cnic: null,
      });
    }
    for (const st of family) {
      st.guardianPhone = phone;
      const grade = gradeOf(st.classId);
      const newThisMonth = st.joinedMonth === school.currentMonth;
      let admittedOn: string;
      if (newThisMonth)
        admittedOn = isoDate(2026, 12, 1 + Math.floor(rand(st.index, 71) * 11));
      else if (rand(st.index, 70) < 0.035) {
        const m = academicMonth(
          academicStart,
          Math.floor(rand(st.index, 72) * 8),
        );
        admittedOn = isoDate(
          m.year,
          m.month,
          1 + Math.floor(rand(st.index, 73) * 26),
        );
      } else {
        admittedOn = isoDate(
          2020 + Math.floor(rand(st.index, 74) * 6),
          4 + Math.floor(rand(st.index, 75) * 3),
          1 + Math.floor(rand(st.index, 76) * 26),
        );
      }
      store.profiles.set(st.id, {
        id: st.id,
        admissionNo: `HZ-${admittedOn.slice(2, 4)}-${pad(st.index + 1, 4)}`,
        gender: st.gender,
        dob:
          rand(st.index, 90) < 0.04
            ? null
            : isoDate(
                2026 - (5 + grade) - Math.floor(rand(st.index, 91) * 2),
                1 + Math.floor(rand(st.index, 92) * 12),
                1 + Math.floor(rand(st.index, 93) * 27),
              ),
        admittedOn,
        address: `House ${1 + Math.floor(rand(st.index, 94) * 120)}, Street ${1 + Math.floor(rand(st.index, 95) * 20)}, ${pick(AREAS, rand(st.index, 96))}, Lahore`,
        previousSchool:
          rand(st.index, 97) < 0.25 ? pick(SCHOOLS, rand(st.index, 98)) : null,
        medicalNotes:
          rand(st.index, 99) < 0.06 ? pick(MEDICAL, rand(st.index, 100)) : null,
        bForm: `00000-${pad(st.index + 1, 7)}-0`,
        guardianIds: sid ? [gid, sid] : [gid],
      });
    }
  }
  store.nextAdmission = school.students.length;
  for (const st of school.students)
    store.attendance.set(st.id, new Uint8Array(TREND_DAYS));
  buildAttendance(school, store);

  // Students who left this academic year, one per withdrawal record.
  const sectionIds = school.classes.map((c) => c.id);
  school.withdrawals.forEach((w, i) => {
    const sectionId = sectionIds[Math.floor(rand(i, 110) * sectionIds.length)]!;
    const male = rand(i, 111) < 0.5;
    const n = store.nextGuardian++;
    const gid = `g-${pad(n + 1, 4)}`;
    const surname = pick(LAST, rand(i, 112));
    store.guardians.set(gid, {
      id: gid,
      name: `${pick(MALE, rand(i, 113))} ${surname}`,
      relation: "father",
      phone: phoneOf(n),
      altPhone: null,
      cnic: null,
    });
    store.profiles.set(w.studentId, {
      id: w.studentId,
      admissionNo: `HZ-22-${pad(9000 + i, 4)}`,
      gender: male ? "male" : "female",
      dob: isoDate(
        2026 - (5 + gradeOf(sectionId)),
        1 + Math.floor(rand(i, 114) * 12),
        1 + Math.floor(rand(i, 115) * 27),
      ),
      admittedOn: isoDate(2021, 4, 10),
      address: `House ${1 + Math.floor(rand(i, 116) * 120)}, Street ${1 + Math.floor(rand(i, 117) * 20)}, ${pick(AREAS, rand(i, 118))}, Lahore`,
      previousSchool: null,
      medicalNotes: null,
      bForm: `00000-${pad(9000 + i, 7)}-0`,
      guardianIds: [gid],
    });
    store.former.set(w.studentId, {
      id: w.studentId,
      name: `${pick(male ? MALE : FEMALE, rand(i, 119))} ${surname}`,
      sectionId,
      roll: pad(61 + (i % 9), 3),
      withdrawal: { date: w.date, reason: w.reason, notes: w.notes },
    });
  });
  return store;
}

const lateOf = (index: number, d: number) => rand(index, d, 31) < 0.05;

/**
 * The last 30 school days for every student, from the same random numbers the
 * dashboard counts with, so a class's daily present total never changes. A few
 * students are then made at-risk by swapping absences with classmates, which
 * keeps every class total on every day the same.
 */
function buildAttendance(school: School, store: Store) {
  const byClass = new Map<string, Student[]>();
  for (const st of school.students)
    byClass.set(st.classId, [...(byClass.get(st.classId) ?? []), st]);
  for (const [classId, students] of byClass) {
    const cls = school.classById.get(classId)!;
    for (let d = 0; d < TREND_DAYS; d++) {
      for (const st of students) {
        const present = rand(st.index, d, 15) < cls.attendanceBias;
        store.attendance.get(st.id)![d] =
          d === TREND_DAYS - 1 && !cls.attendanceMarked
            ? 3
            : present
              ? lateOf(st.index, d)
                ? 2
                : 1
              : 0;
      }
    }
  }
  const swapAbsent = (student: Student, d: number) => {
    const mine = store.attendance.get(student.id)!;
    if (mine[d] === 0 || mine[d] === 3) return;
    const partner = (byClass.get(student.classId) ?? []).find(
      (p) =>
        p.id !== student.id &&
        store.attendance.get(p.id)![d] === 0 &&
        !AT_RISK.has(p.id),
    );
    if (!partner) return;
    store.attendance.get(partner.id)![d] = 1;
    mine[d] = 0;
  };
  const AT_RISK = new Set<string>();
  const pool = school.students
    .filter((st) =>
      [
        "c-8-A",
        "c-3-B",
        "c-8-B",
        "c-5-B",
        "c-2-B",
        "c-9-A",
        "c-6-A",
        "c-1-B",
      ].includes(st.classId),
    )
    .sort((a, b) => rand(a.index, 120) - rand(b.index, 120))
    .slice(0, 26);
  pool.forEach((st) => AT_RISK.add(st.id));
  pool.forEach((st, i) => {
    const cls = school.classById.get(st.classId)!;
    const last = cls.attendanceMarked ? TREND_DAYS - 1 : TREND_DAYS - 2;
    if (i < 14) {
      // Absent for the last 3 to 8 school days.
      const run = ABSENCE_STREAK + (i % 6);
      for (let d = last - run + 1; d <= last; d++) swapAbsent(st, d);
    } else {
      // Absent on 9 of the 30 days: below the low-attendance line.
      for (let d = 1; d < TREND_DAYS - 1; d += 3) swapAbsent(st, d);
    }
  });
}

const g = globalThis as unknown as { __hazriStudents?: Store };
/** A dev server keeps this across hot reloads: rebuild it when the school was rebuilt. */
const store = () => {
  const cur = g.__hazriStudents;
  return cur && cur.school === getSchool() ? cur : (g.__hazriStudents = seed());
};

// ---------------------------------------------------------------------------
// Derived facts
// ---------------------------------------------------------------------------

const DAY_STATUS: DayStatus[] = ["absent", "present", "late", "notMarked"];

function factsOf(st: Store, school: School) {
  if (st.facts?.version === school.version) return st.facts.map;
  const owing = new Map(dues(school).map((d) => [d.id, d]));
  const map = new Map<string, Facts>();
  for (const s of school.students) {
    const days = st.attendance.get(s.id);
    const due = owing.get(s.id);
    if (!days) {
      map.set(s.id, {
        attendance: null,
        today: "none",
        streak: 0,
        duesPaisa: due?.paisa ?? 0,
        overdueDays: due?.overdueDays ?? 0,
      });
      continue;
    }
    let marked = 0;
    let present = 0;
    for (const v of days) {
      if (v === 3) continue;
      marked++;
      if (v !== 0) present++;
    }
    let streak = 0;
    let d = TREND_DAYS - 1;
    if (days[d] === 3) d--;
    for (; d >= 0 && days[d] === 0; d--) streak++;
    map.set(s.id, {
      attendance: marked ? present / marked : null,
      today: DAY_STATUS[days[TREND_DAYS - 1]!]!,
      streak,
      duesPaisa: due?.paisa ?? 0,
      overdueDays: due?.overdueDays ?? 0,
    });
  }
  st.facts = { version: school.version, map };
  return map;
}

const sectionLabel = (sections: SectionView[], id: string) =>
  sections.find((s) => s.id === id)?.label ?? id;

function guardianOf(st: Store, profile: Profile) {
  return st.guardians.get(profile.guardianIds[0]!)!;
}

function rowOf(
  st: Store,
  school: School,
  student: Student,
  sections: SectionView[],
  facts: Map<string, Facts>,
): StudentRow {
  const p = st.profiles.get(student.id)!;
  const guardian = guardianOf(st, p);
  const f = facts.get(student.id)!;
  return {
    id: student.id,
    admissionNo: p.admissionNo,
    name: student.name,
    gender: p.gender,
    sectionLabel: sectionLabel(sections, student.classId),
    sectionId: student.classId,
    classId: sections.find((s) => s.id === student.classId)?.classId ?? "",
    roll: student.roll,
    guardianName: guardian.name,
    guardianPhone: guardian.phone,
    attendance: f.attendance,
    today: f.today,
    streak: f.streak,
    duesPaisa: f.duesPaisa,
    overdueDays: f.overdueDays,
    status: "active",
    isNew: student.joinedMonth === school.currentMonth,
    incomplete: !guardian.phone || !p.dob,
    admittedOn: p.admittedOn,
  };
}

function formerRow(st: Store, f: Former, sections: SectionView[]): StudentRow {
  const p = st.profiles.get(f.id)!;
  const guardian = guardianOf(st, p);
  return {
    id: f.id,
    admissionNo: p.admissionNo,
    name: f.name,
    gender: p.gender,
    sectionLabel: sectionLabel(sections, f.sectionId),
    sectionId: f.sectionId,
    classId: sections.find((s) => s.id === f.sectionId)?.classId ?? "",
    roll: f.roll,
    guardianName: guardian.name,
    guardianPhone: guardian.phone,
    attendance: null,
    today: "none",
    streak: 0,
    duesPaisa: 0,
    overdueDays: 0,
    status: "withdrawn",
    isNew: false,
    incomplete: false,
    admittedOn: p.admittedOn,
  };
}

/** Sections a role may see: a teacher only sections they lead or teach in. */
function visibleSections(scope: Scope) {
  const all = peekSections();
  if (scope.role !== "teacher") return all;
  return all.filter(
    (s) =>
      s.teacherId === scope.teacherId ||
      peekSubjects(s).some((x) => x.teacherId === scope.teacherId),
  );
}

function allRows(scope: Scope) {
  const school = getSchool();
  const st = store();
  const sections = visibleSections(scope);
  const ids = new Set(sections.map((s) => s.id));
  const facts = factsOf(st, school);
  const all = peekSections();
  const active = school.students
    .filter((s) => ids.has(s.classId))
    .map((s) => rowOf(st, school, s, all, facts));
  const former = [...st.former.values()]
    .filter((f) => ids.has(f.sectionId))
    .map((f) => formerRow(st, f, all));
  return { active, former, school, st, facts };
}

// ---------------------------------------------------------------------------
// Async client (the mock adapter)
// ---------------------------------------------------------------------------

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const delay = () => sleep(process.env.NODE_ENV === "development" ? 300 : 0);

/** Latency in development only; MOCK_SCENARIO=loading|error|empty for checking states. */
async function load<T>(pick: (scenario: "empty" | undefined) => T): Promise<T> {
  const dev = process.env.NODE_ENV === "development";
  const scenario = dev ? process.env.MOCK_SCENARIO : undefined;
  if (dev) await sleep(scenario === "loading" ? 30_000 : 300);
  if (scenario === "error") throw new Error("Simulated error");
  return pick(scenario === "empty" ? "empty" : undefined);
}

export const getSummary = (scope: Scope) =>
  load((scenario) => {
    if (scenario === "empty") {
      return {
        total: 0,
        admitted: 0,
        withdrawn: 0,
        withDues: 0,
        duesPaisa: 0,
        lowAttendance: 0,
        streak: 0,
        incomplete: 0,
      };
    }
    const { active, school } = allRows(scope);
    const month = TODAY.slice(0, 7);
    return {
      total: active.length,
      admitted: active.filter((r) => r.isNew).length,
      withdrawn: school.withdrawals.filter((w) => w.date.slice(0, 7) === month)
        .length,
      withDues: active.filter((r) => r.duesPaisa > 0).length,
      duesPaisa: active.reduce((n, r) => n + r.duesPaisa, 0),
      lowAttendance: active.filter(
        (r) => r.attendance !== null && r.attendance < LOW_ATTENDANCE_PERCENT,
      ).length,
      streak: active.filter((r) => r.streak >= ABSENCE_STREAK).length,
      incomplete: active.filter((r) => r.incomplete).length,
    };
  });

function matches(r: StudentRow, f: Filters, search: string) {
  if (f.class && r.classId !== f.class) return false;
  if (f.section && r.sectionId !== f.section) return false;
  if (f.status === "new" && !r.isNew) return false;
  if (f.fees === "dues" && r.duesPaisa === 0) return false;
  if (f.fees === "clear" && r.duesPaisa > 0) return false;
  if (f.fees === "over30" && !(r.duesPaisa > 0 && r.overdueDays > OVERDUE_30))
    return false;
  if (f.fees === "over90" && !(r.duesPaisa > 0 && r.overdueDays > OVERDUE_90))
    return false;
  if (
    f.attendance === "low" &&
    !(r.attendance !== null && r.attendance < LOW_ATTENDANCE_PERCENT)
  )
    return false;
  if (f.attendance === "streak" && r.streak < ABSENCE_STREAK) return false;
  if (f.attendance === "absentToday" && r.today !== "absent") return false;
  if (f.record === "incomplete" && !r.incomplete) return false;
  if (search) {
    const digits = search.replace(/\D/g, "");
    const hay = [r.name, r.admissionNo, r.roll, r.guardianName]
      .join(" ")
      .toLowerCase();
    if (
      !hay.includes(search) &&
      !(
        digits.length >= 3 &&
        r.guardianPhone.replace(/\D/g, "").includes(digits)
      )
    )
      return false;
  }
  return true;
}

const SECTION_ORDER = (id: string) => {
  const [, grade, sec] = id.split("-");
  return Number(grade) * 100 + (sec ?? "").charCodeAt(0);
};

function sorted(rows: StudentRow[], f: Filters) {
  const dir = f.dir === "desc" ? -1 : 1;
  const by: Record<Filters["sort"], (a: StudentRow, b: StudentRow) => number> =
    {
      name: (a, b) => a.name.localeCompare(b.name),
      class: (a, b) =>
        SECTION_ORDER(a.sectionId) - SECTION_ORDER(b.sectionId) ||
        a.roll.localeCompare(b.roll),
      dues: (a, b) =>
        a.duesPaisa - b.duesPaisa || a.overdueDays - b.overdueDays,
      attendance: (a, b) => (a.attendance ?? 2) - (b.attendance ?? 2),
      admitted: (a, b) => a.admittedOn.localeCompare(b.admittedOn),
    };
  return [...rows].sort(
    (a, b) => dir * by[f.sort](a, b) || a.name.localeCompare(b.name),
  );
}

function filtered(scope: Scope, f: Filters) {
  const { active, former } = allRows(scope);
  const search = f.q.trim().toLowerCase();
  const base = f.status === "withdrawn" ? former : active;
  return sorted(
    base.filter((r) => matches(r, f, search)),
    f,
  );
}

/** One page of students for the filters in the URL. Filtering, sorting and paging happen here. */
export const listStudents = (f: Filters, scope: Scope) =>
  load((scenario) => {
    if (scenario === "empty")
      return {
        rows: [] as StudentRow[],
        total: 0,
        page: 1,
        pages: 1,
        schoolTotal: 0,
      };
    const all = filtered(scope, f);
    const pages = Math.max(1, Math.ceil(all.length / f.pageSize));
    const page = Math.min(Math.max(1, f.page), pages);
    return {
      rows: all.slice((page - 1) * f.pageSize, page * f.pageSize),
      total: all.length,
      page,
      pages,
      schoolTotal: allRows(scope).active.length,
    };
  });

/** Every student matching the filters, for the CSV. No B-form, CNIC or medical notes. */
export const exportStudents = (f: Filters, scope: Scope) =>
  load((scenario) => (scenario === "empty" ? [] : filtered(scope, f)));

export const getRowsByIds = (ids: string[], scope: Scope) =>
  load(() => {
    const want = new Set(ids);
    const { active, former } = allRows(scope);
    return [...active, ...former].filter((r) => want.has(r.id));
  });

const MONTHS = Array.from({ length: 9 }, (_, i) => i);

/** Admitted against withdrawn for each month of the academic year so far. */
export const getEnrolmentTrend = () =>
  load((scenario) => {
    const school = getSchool();
    const st = store();
    const start = academicYears[0].startYear;
    const rows = MONTHS.slice(0, school.currentMonth + 1).map((i) => {
      const { year, month } = academicMonth(start, i);
      const key = `${year}-${pad(month)}`;
      return {
        year,
        month,
        admitted:
          scenario === "empty"
            ? 0
            : [...st.profiles.values()].filter(
                (p) => p.admittedOn.slice(0, 7) === key,
              ).length,
        withdrawn:
          scenario === "empty"
            ? 0
            : school.withdrawals.filter((w) => w.date.slice(0, 7) === key)
                .length,
      };
    });
    const admitted = rows.reduce((n, r) => n + r.admitted, 0);
    const withdrawn = rows.reduce((n, r) => n + r.withdrawn, 0);
    return { rows, admitted, withdrawn, net: admitted - withdrawn };
  });

export const getWithdrawalReasons = () =>
  load((scenario) => {
    const school = getSchool();
    const counts = new Map<WithdrawalReason, number>();
    for (const w of scenario === "empty" ? [] : school.withdrawals)
      counts.set(w.reason, (counts.get(w.reason) ?? 0) + 1);
    return [...counts.entries()]
      .map(([reason, count]) => ({ reason, count }))
      .sort((a, b) => b.count - a.count);
  });

// Profile ---------------------------------------------------------------------

function detailOf(id: string, scope: Scope): StudentDetail | null {
  const { st, school, facts } = allRows(scope);
  const sections = peekSections();
  const p = st.profiles.get(id);
  if (!p) return null;
  const student = school.students.find((s) => s.id === id);
  const former = st.former.get(id);
  if (!student && !former) return null;
  if (
    !visibleSections(scope).some(
      (s) => s.id === (student?.classId ?? former!.sectionId),
    )
  )
    return null;
  const row = student
    ? rowOf(st, school, student, sections, facts)
    : formerRow(st, former!, sections);
  const guardians: GuardianView[] = p.guardianIds.map((gid, i) => ({
    ...st.guardians.get(gid)!,
    primary: i === 0,
  }));
  const siblingIds = new Set<string>();
  for (const [sid, other] of st.profiles) {
    if (
      sid !== id &&
      other.guardianIds.some((gid) => p.guardianIds.includes(gid))
    )
      siblingIds.add(sid);
  }
  const siblings = [...siblingIds].flatMap((sid): SiblingView[] => {
    const s = school.students.find((x) => x.id === sid);
    const f = st.former.get(sid);
    if (s)
      return [
        {
          id: sid,
          name: s.name,
          sectionLabel: sectionLabel(sections, s.classId),
          status: "active" as const,
        },
      ];
    if (f)
      return [
        {
          id: sid,
          name: f.name,
          sectionLabel: sectionLabel(sections, f.sectionId),
          status: "withdrawn" as const,
        },
      ];
    return [];
  });
  return {
    ...row,
    dob: p.dob,
    address: p.address,
    previousSchool: p.previousSchool,
    medicalNotes: p.medicalNotes,
    bForm: p.bForm,
    guardians,
    siblings,
    withdrawal: former?.withdrawal ?? null,
    dues: { paisa: row.duesPaisa, overdueDays: row.overdueDays },
  };
}

export const getStudent = (id: string, scope: Scope) =>
  load((scenario) => (scenario === "empty" ? null : detailOf(id, scope)));

/** An existing guardian with this phone, and their children, for linking siblings. */
export const findGuardianByPhone = (phone: string) =>
  load(() => {
    const st = store();
    const school = getSchool();
    const guardian = [...st.guardians.values()].find(
      (x) => x.phone && x.phone === phone,
    );
    if (!guardian) return null;
    const sections = peekSections();
    const children = [...st.profiles.values()]
      .filter((p) => p.guardianIds.includes(guardian.id))
      .flatMap((p) => {
        const s = school.students.find((x) => x.id === p.id);
        return s
          ? [
              {
                id: s.id,
                name: s.name,
                sectionLabel: sectionLabel(sections, s.classId),
              },
            ]
          : [];
      });
    return {
      guardian: {
        id: guardian.id,
        name: guardian.name,
        relation: guardian.relation,
        phone: guardian.phone,
      },
      children,
    };
  });

/** A student with the same name and date of birth. */
export const findDuplicate = (name: string, dob: string, ignoreId?: string) =>
  load(() => {
    const st = store();
    const school = getSchool();
    const hit = school.students.find(
      (s) =>
        s.id !== ignoreId &&
        s.name.toLowerCase() === name.trim().toLowerCase() &&
        st.profiles.get(s.id)?.dob === dob,
    );
    return hit ? { id: hit.id, name: hit.name } : null;
  });

export const getStudentAttendance = (id: string) =>
  load((scenario) => {
    const st = store();
    const school = getSchool();
    const days = st.attendance.get(id);
    const student = school.students.find((s) => s.id === id);
    if (!days || !student || scenario === "empty") return null;
    const dates = schoolDays(TREND_DAYS);
    const month = TODAY.slice(0, 7);
    const facts = factsOf(st, school).get(id)!;
    const absent = [...days].filter((v) => v === 0).length;
    return {
      month: dates
        .map((date, i) => ({ date, status: DAY_STATUS[days[i]!]! }))
        .filter((d) => d.date.startsWith(month)),
      percent: facts.attendance,
      streak: facts.streak,
      // The mock keeps 30 days; the rest of the year is an estimate from the same student.
      absencesYear: absent + Math.floor(rand(student.index, 130) * 12),
    };
  });

export const getStudentFees = (id: string) =>
  load((scenario) => {
    const school = getSchool();
    const student = school.students.find((s) => s.id === id);
    if (!student || scenario === "empty") return null;
    const mine = school.invoices.filter((i) => i.studentId === id);
    const month = mine.filter((i) => i.monthIndex === school.currentMonth);
    const owing = dues(school).find((d) => d.id === id);
    return {
      billedPaisa: month.reduce((n, i) => n + i.amountPaisa, 0),
      collectedPaisa: month
        .filter((i) => i.paidOn)
        .reduce((n, i) => n + i.amountPaisa, 0),
      duesPaisa: owing?.paisa ?? 0,
      overdueDays: owing?.overdueDays ?? 0,
      payments: mine
        .filter((i) => i.paidAt)
        .sort((a, b) => (a.paidAt! < b.paidAt! ? 1 : -1))
        .slice(0, 10)
        .map((i) => ({
          receipt: i.receipt!,
          paisa: i.amountPaisa,
          method: i.method!,
          paidAt: i.paidAt!,
        })),
    };
  });

const EXAMS = [
  { id: "e-21", name: "November monthly test", date: "2026-11-24" },
  { id: "e-20", name: "First term examination", date: "2026-10-12" },
  { id: "e-19", name: "September monthly test", date: "2026-09-14" },
];
const gradeFor = (percent: number) =>
  percent >= 90
    ? "A+"
    : percent >= 80
      ? "A"
      : percent >= 70
        ? "B"
        : percent >= 60
          ? "C"
          : percent >= 50
            ? "D"
            : "F";

/** The last three exams, and the subject marks of the latest. */
export const getStudentResults = (id: string) =>
  load((scenario) => {
    const school = getSchool();
    const student = school.students.find((s) => s.id === id);
    if (!student || scenario === "empty") return null;
    const ability = 0.35 + rand(student.index, 140) * 0.55;
    const marks = (e: number) =>
      MARKS_SUBJECTS.map((subject, k) => ({
        subject,
        marks: Math.max(
          25,
          Math.min(
            99,
            Math.round(
              ability * 100 + (rand(student.index, 141 + e, k) - 0.5) * 22,
            ),
          ),
        ),
        total: 100,
      }));
    const exams = EXAMS.map((e, i) => {
      const m = marks(i);
      const percent = m.reduce((n, x) => n + x.marks, 0) / (m.length * 100);
      return { ...e, percent, grade: gradeFor(percent * 100), marks: m };
    });
    return {
      exams: exams.map((e) => ({
        id: e.id,
        name: e.name,
        date: e.date,
        percent: e.percent,
        grade: e.grade,
      })),
      latest: exams[0]!.marks,
    };
  });

// Forms -----------------------------------------------------------------------

export const getSectionOptions = () =>
  load((scenario): SectionOption[] =>
    scenario === "empty"
      ? []
      : peekSections().map((s) => ({
          id: s.id,
          classId: s.classId,
          label: s.label,
          capacity: s.capacity,
          strength: s.strength,
          seatsLeft: s.capacity - s.strength,
        })),
  );

const nextRoll = (school: School, sectionId: string) =>
  pad(
    Math.max(
      0,
      ...school.students
        .filter((s) => s.classId === sectionId)
        .map((s) => Number(s.roll)),
    ) + 1,
    3,
  );

export const getNextRoll = (sectionId: string) =>
  load(() => nextRoll(getSchool(), sectionId));

// ---------------------------------------------------------------------------
// Mutations
// ---------------------------------------------------------------------------

const fail = (
  error: Extract<MutationResult, { ok: false }>["error"],
  detail?: string,
): MutationResult => ({ ok: false, error, detail });

/** A section added on the Classes page becomes a class in the school model on its first student. */
function ensureClass(school: School, sectionId: string) {
  if (school.classById.has(sectionId)) return true;
  const section = peekSections().find((s) => s.id === sectionId);
  if (!section) return false;
  const cls = {
    id: section.id,
    grade: gradeOf(`c-${section.className.replace(/\D/g, "") || 0}`),
    name: section.label,
    feePaisa: 0,
    challanGenerated: false,
    attendanceMarked: false,
    attendanceBias: 0.95,
  };
  school.classes.push(cls);
  school.classById.set(cls.id, cls);
  return true;
}

export type AdmitInput = {
  name: string;
  gender: Gender;
  dob: string | null;
  previousSchool: string | null;
  bForm: string | null;
  address: string;
  guardian: {
    name: string;
    relation: Relation;
    phone: string;
    existingId: string | null;
  };
  second: { name: string; relation: Relation; phone: string } | null;
  sectionId: string;
  roll: string;
  admittedOn: string;
  medicalNotes: string | null;
  confirmDuplicate: boolean;
};

export async function admitStudent(input: AdmitInput): Promise<MutationResult> {
  await delay();
  const school = getSchool();
  const st = store();
  if (!PHONE_PATTERN.test(input.guardian.phone) && !input.guardian.existingId)
    return fail("invalid");
  if (!ensureClass(school, input.sectionId)) return fail("notFound");
  if (
    school.students.some(
      (s) => s.classId === input.sectionId && s.roll === input.roll,
    )
  )
    return fail("rollTaken");
  if (!input.confirmDuplicate && input.dob) {
    const dup = school.students.find(
      (s) =>
        s.name.toLowerCase() === input.name.trim().toLowerCase() &&
        st.profiles.get(s.id)?.dob === input.dob,
    );
    if (dup) return fail("duplicate", dup.id);
  }
  let guardianId = input.guardian.existingId;
  if (!guardianId) {
    if (
      [...st.guardians.values()].some((x) => x.phone === input.guardian.phone)
    )
      return fail("phoneTaken");
    guardianId = `g-${pad(++st.nextGuardian + 1, 4)}`;
    st.guardians.set(guardianId, {
      id: guardianId,
      ...input.guardian,
      altPhone: null,
      cnic: null,
    });
  }
  const ids = [guardianId];
  if (input.second?.name) {
    const sid = `g-${pad(++st.nextGuardian + 5000, 4)}`;
    st.guardians.set(sid, {
      id: sid,
      ...input.second,
      altPhone: null,
      cnic: null,
    });
    ids.push(sid);
  }
  const index = st.nextAdmission++;
  const id = `s-${pad(index + 1, 4)}`;
  const guardian = st.guardians.get(guardianId)!;
  school.students.push({
    id,
    index,
    name: input.name.trim(),
    roll: input.roll,
    classId: input.sectionId,
    guardianPhone: guardian.phone,
    joinedMonth: school.currentMonth,
    gender: input.gender,
  });
  st.profiles.set(id, {
    id,
    admissionNo: `HZ-${input.admittedOn.slice(2, 4)}-${pad(index + 1, 4)}`,
    gender: input.gender,
    dob: input.dob,
    admittedOn: input.admittedOn,
    address: input.address,
    previousSchool: input.previousSchool,
    medicalNotes: input.medicalNotes,
    bForm: input.bForm,
    guardianIds: ids,
  });
  st.attendance.set(id, new Uint8Array(TREND_DAYS).fill(3));
  school.version++;
  return { ok: true, id };
}

export type UpdateInput = Pick<
  AdmitInput,
  | "name"
  | "gender"
  | "dob"
  | "previousSchool"
  | "bForm"
  | "address"
  | "medicalNotes"
> & {
  guardian: { name: string; relation: Relation; phone: string };
};

export async function updateStudent(
  id: string,
  input: UpdateInput,
): Promise<MutationResult> {
  await delay();
  const school = getSchool();
  const st = store();
  const student = school.students.find((s) => s.id === id);
  const p = st.profiles.get(id);
  if (!student || !p) return fail("notFound");
  if (!PHONE_PATTERN.test(input.guardian.phone)) return fail("invalid");
  student.name = input.name.trim();
  student.gender = input.gender;
  Object.assign(p, {
    gender: input.gender,
    dob: input.dob,
    address: input.address,
    previousSchool: input.previousSchool,
    medicalNotes: input.medicalNotes,
    bForm: input.bForm,
  });
  const guardian = st.guardians.get(p.guardianIds[0]!)!;
  Object.assign(guardian, input.guardian);
  // Every child of this guardian shows the same phone.
  for (const s of school.students) {
    if (st.profiles.get(s.id)?.guardianIds[0] === guardian.id)
      s.guardianPhone = guardian.phone;
  }
  school.version++;
  return { ok: true, id };
}

export async function changeSection(
  id: string,
  sectionId: string,
  roll: string,
): Promise<MutationResult> {
  await delay();
  const school = getSchool();
  const student = school.students.find((s) => s.id === id);
  if (!student) return fail("notFound");
  if (!ensureClass(school, sectionId)) return fail("notFound");
  if (
    school.students.some(
      (s) => s.id !== id && s.classId === sectionId && s.roll === roll,
    )
  )
    return fail("rollTaken");
  student.classId = sectionId;
  student.roll = roll;
  school.version++;
  return { ok: true, id };
}

export async function withdrawStudent(
  id: string,
  input: { reason: WithdrawalReason; date: string; notes: string },
): Promise<MutationResult> {
  await delay();
  const school = getSchool();
  const st = store();
  const at = school.students.findIndex((s) => s.id === id);
  if (at < 0) return fail(st.former.has(id) ? "alreadyWithdrawn" : "notFound");
  const student = school.students[at]!;
  const owing = dues(school).find((d) => d.id === id);
  st.former.set(id, {
    id,
    name: student.name,
    sectionId: student.classId,
    roll: student.roll,
    withdrawal: { date: input.date, reason: input.reason, notes: input.notes },
  });
  school.withdrawals.push({
    id: `w-${pad(school.withdrawals.length + 1, 3)}`,
    studentId: id,
    date: input.date,
    reason: input.reason,
    notes: input.notes,
  });
  school.students.splice(at, 1);
  // Their bills leave the school's totals; what they owed is reported so the office can follow it up.
  school.invoices = school.invoices.filter((i) => i.studentId !== id);
  school.version++;
  return { ok: true, id, duesPaisa: owing?.paisa ?? 0 };
}

/** For the tests: the shared school and the guardians. */
export const peek = () => ({ school: getSchool(), store: store() });
