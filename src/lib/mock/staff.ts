// Staff for the owner and the principal: the directory, attendance, leave and the profile. Built on the
// same school as the dashboard, the Classes page and the Timetable, so every count reconciles by construction.
// A person's status each day comes from staff-status.ts, which the dashboard and the timetable read too.
// The API replaces this file; see docs/mock-contract-staff.md.
import {
  lastSchoolDays,
  nonSchoolReason,
  YEAR_SCHOOL_DAYS,
} from "./calendar.ts";
import { can } from "../../config/permissions.ts";
import { peekSections, peekSubjects } from "./classes.ts";
import { now } from "./clock.ts";
import { rand } from "./random.ts";
import { deactivateByStaff, hasLogin } from "./roles-store.ts";
import {
  genderOfName,
  getSchool,
  headcount,
  staffToday,
  type School,
} from "./school.ts";
import {
  core,
  leaveOn,
  logAudit,
  nextId,
  pendingLeaveCount,
  recordKey,
  seededStatus,
  statusOn,
} from "./staff-status.ts";
import {
  CONTRACT_SOON_DAYS,
  FREQUENT_ABSENCES,
  FREQUENT_LATES,
  FREQUENT_WINDOW,
  LEAVE_POLICY,
  LEAVE_TYPES,
  TODAY_ISO,
  contractDaysLeft,
  isIn,
  missingFields,
  monthOf,
  schoolDaysIn,
  workingDays,
  yearStartOf,
  type Absentee,
  type AttendanceStatus,
  type DayRow,
  type DayStatus,
  type DayView,
  type EndImpact,
  type EndReason,
  type Filters,
  type LeaveBalance,
  type LeaveDetail,
  type LeaveFilters,
  type LeaveRequest,
  type LeaveRow,
  type LeaveType,
  type MutationResult,
  type Profile,
  type RegisterView,
  type Scope,
  type StaffAttendanceRecord,
  type StaffMember,
  type StaffRow,
  type StaffSummary,
  type Teaching,
  type YearSummary,
} from "./staff-shared.ts";
import { coverFor, periodsOn, teachingOf } from "./timetable.ts";
import { WEEKLY_MAX, WEEKLY_MIN } from "./timetable-shared.ts";

export * from "./staff-shared.ts";

const pad2 = (n: number) => String(n).padStart(2, "0");

// ---------------------------------------------------------------------------
// The people
// ---------------------------------------------------------------------------

const MALE_FIRST = ["Imran", "Tariq", "Naveed", "Farhan", "Salman", "Adnan"];
const FEMALE_FIRST = ["Sadia", "Rabia", "Nadia", "Uzma", "Samina", "Farah"];
const LAST = ["Butt", "Malik", "Sheikh", "Qureshi", "Chaudhry", "Mirza"];
const AREAS = [
  "Johar Town",
  "Model Town",
  "Gulberg",
  "Garden Town",
  "Wapda Town",
  "Samanabad",
  "Township",
  "Iqbal Town",
];
const SUBJECT_DEPARTMENT: Record<string, string> = {
  Mathematics: "Mathematics",
  Urdu: "Languages",
  English: "Languages",
  "General Science": "Sciences",
  Science: "Sciences",
  Physics: "Sciences",
  Chemistry: "Sciences",
  Biology: "Sciences",
  Islamiat: "Humanities",
  "Social Studies": "Humanities",
  "Pakistan Studies": "Humanities",
  Drawing: "Humanities",
  "Computer Science": "Computer Science",
};
const QUALIFICATIONS: Record<string, readonly string[]> = {
  Sciences: [
    "M.Sc. Physics, B.Ed",
    "M.Sc. Chemistry, B.Ed",
    "BS Biology, B.Ed",
  ],
  Mathematics: ["M.Sc. Mathematics, B.Ed", "BS Mathematics, B.Ed"],
  Languages: ["M.A. English, B.Ed", "M.A. Urdu, B.Ed", "BS English"],
  Humanities: ["M.A. Islamic Studies, B.Ed", "M.A. Pakistan Studies, B.Ed"],
  "Computer Science": ["BS Computer Science", "MCS, B.Ed"],
  Primary: ["B.A., B.Ed", "F.A., PTC", "B.Sc., B.Ed"],
};

const SALARY: Record<string, number> = {
  "Head of Department": 95_000,
  "Senior Teacher": 75_000,
  Teacher: 60_000,
  "Junior Teacher": 48_000,
  Principal: 180_000,
  "Vice Principal": 120_000,
  "Head Accountant": 90_000,
  Accountant: 65_000,
  "Admissions Coordinator": 60_000,
  "Office Manager": 70_000,
  Clerk: 42_000,
  Receptionist: 40_000,
  "Security Guard": 32_000,
};

/** Records deliberately left incomplete. */
const NO_CNIC = new Set(["t-07", "t-19", "t-33", "o-04", "g-02"]);
const NO_EMERGENCY = new Set(["t-02", "t-15", "o-06", "g-04", "t-33"]);
/** Contract staff: the date each contract ends. Three end within 30 days of today. */
const CONTRACTS: Record<string, string> = {
  "t-12": "2026-12-24",
  "t-35": "2026-12-31",
  "g-01": "2027-01-05",
  "t-41": "2027-03-31",
  "t-44": "2027-06-30",
};
const PART_TIME = new Set(["t-25", "t-39", "o-08"]);

const OFFICE: Record<string, [string, string, string]> = {
  "a-01": ["Head Accountant", "Accounts", "administration"],
  "a-02": ["Accountant", "Accounts", "administration"],
  "o-01": ["Principal", "Administration", "administration"],
  "o-02": ["Vice Principal", "Administration", "administration"],
  "o-03": ["Admissions Coordinator", "Administration", "administration"],
  "o-04": ["Clerk", "Administration", "administration"],
  "o-05": ["Clerk", "Administration", "administration"],
  "o-06": ["Clerk", "Administration", "administration"],
  "o-07": ["Office Manager", "Administration", "administration"],
  "o-08": ["Receptionist", "Administration", "administration"],
};

type Teach = Map<string, Map<string, number>>;
/** Subjects each teacher teaches in the Classes page, with how many sections. */
function subjectsByTeacher(): Teach {
  const out: Teach = new Map();
  for (const sec of peekSections()) {
    for (const s of peekSubjects(sec)) {
      const mine = out.get(s.teacherId) ?? new Map<string, number>();
      mine.set(s.name, (mine.get(s.name) ?? 0) + 1);
      out.set(s.teacherId, mine);
    }
  }
  return out;
}

const date = (seed: number, from: number, to: number) =>
  `${from + Math.floor(rand(seed, 1) * (to - from + 1))}-${pad2(1 + Math.floor(rand(seed, 2) * 12))}-${pad2(1 + Math.floor(rand(seed, 3) * 28))}`;
const digits = (seed: number, n: number) =>
  Array.from({ length: n }, (_, i) => Math.floor(rand(seed, 10 + i) * 10)).join(
    "",
  );
const phone = (seed: number) =>
  `03${Math.floor(rand(seed, 4) * 5)}${digits(seed, 1)}-${digits(seed + 1, 7)}`;
const cnic = (seed: number) =>
  `35202-${digits(seed, 7)}-${1 + Math.floor(rand(seed, 5) * 9)}`;

function seedMember(
  m: School["staff"][number],
  index: number,
  teach: Teach,
): StaffMember {
  const n = index + 1;
  const gender = genderOfName(m.name);
  const subjects = [...(teach.get(m.id) ?? new Map<string, number>()).entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([name]) => name);
  let designation: string;
  let department: string;
  let category: StaffMember["category"];
  if (m.role === "teacher") {
    category = "teacher";
    const i = Number(m.id.slice(2)) - 1;
    designation =
      i % 9 === 0
        ? "Head of Department"
        : i % 3 === 1
          ? "Senior Teacher"
          : i % 7 === 6
            ? "Junior Teacher"
            : "Teacher";
    const votes = new Map<string, number>();
    for (const s of subjects) {
      const d = SUBJECT_DEPARTMENT[s] ?? "Humanities";
      votes.set(d, (votes.get(d) ?? 0) + 1);
    }
    department =
      [...votes.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "Primary";
  } else if (m.role === "guard") {
    category = "support";
    designation = "Security Guard";
    department = "Security";
  } else {
    [designation, department, category] = OFFICE[m.id] as [
      string,
      string,
      StaffMember["category"],
    ];
  }
  const employmentType = CONTRACTS[m.id]
    ? "contract"
    : PART_TIME.has(m.id)
      ? "part_time"
      : "full_time";
  const joinedOn = CONTRACTS[m.id]
    ? `2025-${pad2(1 + (n % 12))}-${pad2(1 + (n % 27))}`
    : date(n * 31, 2009, 2025);
  const joinedYear = Number(joinedOn.slice(0, 4));
  const emergencyFirst =
    gender === "male"
      ? FEMALE_FIRST[n % FEMALE_FIRST.length]
      : MALE_FIRST[n % MALE_FIRST.length];
  const surname = m.name.split(" ").slice(1).join(" ");
  const pool = QUALIFICATIONS[department];
  const salary = (SALARY[designation] ?? 40_000) + (n % 5) * 500;
  return {
    id: m.id,
    name: m.name,
    gender,
    dob: date(n * 17, 1966, 2000),
    phone: phone(n * 13),
    email:
      category === "support" || rand(n, 6) < 0.35
        ? null
        : `${m.name.toLowerCase().replace(/\s+/g, ".")}@gmail.com`,
    address: `House ${1 + Math.floor(rand(n, 7) * 240)}, Street ${1 + Math.floor(rand(n, 8) * 30)}, ${AREAS[n % AREAS.length]}, Lahore`,
    cnic: NO_CNIC.has(m.id) ? null : cnic(n * 7),
    emergencyName: NO_EMERGENCY.has(m.id)
      ? null
      : `${emergencyFirst} ${surname}`,
    emergencyPhone: NO_EMERGENCY.has(m.id) ? null : phone(n * 29),
    qualification:
      category === "teacher"
        ? (pool?.[n % pool.length] ?? "B.A., B.Ed")
        : category === "support"
          ? "Matric"
          : designation === "Principal"
            ? "M.Ed"
            : designation.includes("Accountant")
              ? "B.Com, ACCA"
              : "B.A.",
    experienceYears: Math.max(
      1,
      2026 - joinedYear + Math.floor(rand(n, 9) * 6),
    ),
    category,
    designation,
    department,
    employmentType,
    joinedOn,
    contractEndsOn: CONTRACTS[m.id] ?? null,
    salaryPaisa: salary * 100,
    subjects,
    status: "active",
    endedOn: null,
    endReason: null,
    endNotes: null,
  };
}

const FORMER: {
  id: string;
  name: string;
  category: StaffMember["category"];
  designation: string;
  department: string;
  endedOn: string;
  reason: EndReason;
  notes: string;
  joinedOn: string;
}[] = [
  {
    id: "f-01",
    name: "Sadia Butt",
    category: "teacher",
    designation: "Senior Teacher",
    department: "Languages",
    endedOn: "2026-03-31",
    reason: "resigned",
    notes: "Moved to Islamabad with her family.",
    joinedOn: "2016-08-01",
  },
  {
    id: "f-02",
    name: "Naveed Malik",
    category: "teacher",
    designation: "Teacher",
    department: "Sciences",
    endedOn: "2026-06-30",
    reason: "contract_ended",
    notes: "One-year contract was not renewed.",
    joinedOn: "2025-07-01",
  },
  {
    id: "f-03",
    name: "Tariq Sheikh",
    category: "support",
    designation: "Security Guard",
    department: "Security",
    endedOn: "2026-08-20",
    reason: "terminated",
    notes: "Repeated absence from the night shift.",
    joinedOn: "2022-02-01",
  },
  {
    id: "f-04",
    name: "Uzma Qureshi",
    category: "administration",
    designation: "Clerk",
    department: "Administration",
    endedOn: "2026-10-15",
    reason: "resigned",
    notes: "Joined a bank.",
    joinedOn: "2019-04-01",
  },
  {
    id: "f-05",
    name: "Imran Mirza",
    category: "teacher",
    designation: "Head of Department",
    department: "Mathematics",
    endedOn: "2025-12-31",
    reason: "retired",
    notes: "Retired after 31 years of service.",
    joinedOn: "1994-08-01",
  },
];

type Store = { school: School; members: Map<string, StaffMember> };
const g = globalThis as unknown as { __hazriStaff?: Store };

function seed(school: School): Store {
  const teach = subjectsByTeacher();
  const members = new Map<string, StaffMember>();
  school.staff.forEach((m, i) => members.set(m.id, seedMember(m, i, teach)));
  FORMER.forEach((f, i) => {
    const gender = genderOfName(f.name);
    members.set(f.id, {
      id: f.id,
      name: f.name,
      gender,
      dob: date(900 + i, 1960, 1985),
      phone: phone(900 + i),
      email: null,
      address: `House ${40 + i}, Street ${3 + i}, ${AREAS[i]}, Lahore`,
      cnic: cnic(900 + i),
      emergencyName: `${MALE_FIRST[i]} ${LAST[i]}`,
      emergencyPhone: phone(950 + i),
      qualification: f.category === "teacher" ? "M.A., B.Ed" : "Matric",
      experienceYears: 2026 - Number(f.joinedOn.slice(0, 4)),
      category: f.category,
      designation: f.designation,
      department: f.department,
      employmentType: f.reason === "contract_ended" ? "contract" : "full_time",
      joinedOn: f.joinedOn,
      contractEndsOn: f.reason === "contract_ended" ? f.endedOn : null,
      salaryPaisa: (SALARY[f.designation] ?? 40_000) * 100,
      subjects: [],
      status: "former",
      endedOn: f.endedOn,
      endReason: f.reason,
      endNotes: f.notes,
    });
  });
  return { school, members };
}

const store = (): Store => {
  const school = getSchool();
  const cur = g.__hazriStaff;
  return cur && cur.school === school ? cur : (g.__hazriStaff = seed(school));
};
const members = () => [...store().members.values()];
const active = () => members().filter((m) => m.status === "active");
const nameOf = (id: string | null) =>
  (id && store().members.get(id)?.name) || null;

/** The person acting: a staff member, or "owner" when the owner is signed in. */
const actorOf = (scope: Scope) => scope.staffId ?? "owner";

// ---------------------------------------------------------------------------
// Attendance records and derived figures
// ---------------------------------------------------------------------------

function recordOf(id: string, day: string): StaffAttendanceRecord | null {
  const edited = core().overrides.get(recordKey(id, day));
  if (edited) return edited;
  const status = seededStatus(id, day);
  if (!status) return null;
  return {
    staffId: id,
    date: day,
    status,
    note: null,
    markedBy: "o-01",
    markedAt: `${day}T08:${pad2(10 + Math.floor(rand(Number(id.slice(2)) || 1, 77) * 30))}:00+05:00`,
    edited: false,
  };
}

/** Absences and lates over the last school days; leave days are neither. */
function tally(id: string, days: readonly string[]) {
  let absences = 0;
  let lates = 0;
  for (const d of days) {
    const s = statusOn(id, d);
    if (s === "absent") absences++;
    else if (s === "late") lates++;
  }
  return { absences, lates };
}

function row(m: StaffMember, window: readonly string[]): StaffRow {
  const { absences, lates } = tally(m.id, window);
  return {
    id: m.id,
    name: m.name,
    category: m.category,
    designation: m.designation,
    department: m.department,
    employmentType: m.employmentType,
    phone: m.phone,
    joinedOn: m.joinedOn,
    contractEndsOn: m.contractEndsOn,
    contractDaysLeft: m.status === "active" ? contractDaysLeft(m) : null,
    status: m.status,
    endedOn: m.endedOn,
    today: m.status === "active" ? statusOn(m.id, TODAY_ISO) : null,
    missing: missingFields(m),
    absences,
    lates,
    weeklyPeriods:
      m.category === "teacher" ? teachingOf(m.id).weeklyPeriods : null,
  };
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const delay = () => sleep(process.env.NODE_ENV === "development" ? 300 : 0);

/** Latency in development only; MOCK_SCENARIO=loading|error|empty for checking states. */
async function load<T>(pick: (empty: boolean) => T): Promise<T> {
  const dev = process.env.NODE_ENV === "development";
  const scenario = dev ? process.env.MOCK_SCENARIO : undefined;
  if (dev) await sleep(scenario === "loading" ? 30_000 : 300);
  if (scenario === "error") throw new Error("Simulated error");
  return pick(scenario === "empty");
}

const isContractSoon = (r: Pick<StaffRow, "contractDaysLeft" | "status">) =>
  r.status === "active" &&
  r.contractDaysLeft !== null &&
  r.contractDaysLeft <= CONTRACT_SOON_DAYS;

// ---------------------------------------------------------------------------
// Directory
// ---------------------------------------------------------------------------

const rowsFor = (f: Filters) => {
  const window = lastSchoolDays(FREQUENT_WINDOW);
  const q = f.q.trim().toLowerCase();
  let rows = members()
    .filter((m) => f.status === "all" || m.status === f.status)
    .map((m) => row(m, window));
  if (f.category !== "all")
    rows = rows.filter((r) => r.category === f.category);
  if (f.designation) rows = rows.filter((r) => r.designation === f.designation);
  if (f.department) rows = rows.filter((r) => r.department === f.department);
  if (f.type !== "all") rows = rows.filter((r) => r.employmentType === f.type);
  if (q)
    rows = rows.filter((r) =>
      [r.name, r.designation, r.department, r.phone, r.id].some((v) =>
        v.toLowerCase().includes(q),
      ),
    );
  if (f.today !== "all")
    rows = rows.filter((r) =>
      r.today === null
        ? false
        : f.today === "in"
          ? isIn(r.today)
          : r.today === f.today,
    );
  if (f.flag === "incomplete") rows = rows.filter((r) => r.missing.length > 0);
  if (f.flag === "contract") rows = rows.filter(isContractSoon);
  const sign = f.dir === "asc" ? 1 : -1;
  const by: Record<Filters["sort"], (a: StaffRow, b: StaffRow) => number> = {
    name: (a, b) => a.name.localeCompare(b.name),
    designation: (a, b) =>
      a.designation.localeCompare(b.designation) ||
      a.name.localeCompare(b.name),
    joined: (a, b) => a.joinedOn.localeCompare(b.joinedOn),
    absences: (a, b) => a.absences - b.absences || a.lates - b.lates,
  };
  return rows.sort((a, b) => sign * by[f.sort](a, b));
};

export const listStaff = (f: Filters) =>
  load((empty) => {
    const all = empty ? [] : rowsFor(f);
    const pageCount = Math.max(1, Math.ceil(all.length / f.pageSize));
    const page = Math.min(f.page, pageCount);
    return {
      total: all.length,
      page,
      pageCount,
      pageSize: f.pageSize,
      rows: all.slice((page - 1) * f.pageSize, page * f.pageSize),
    };
  });

export const exportStaff = (f: Filters) => load(() => rowsFor(f));

export const getFilterOptions = () =>
  load(() => ({
    designations: [...new Set(members().map((m) => m.designation))].sort(),
    departments: [...new Set(members().map((m) => m.department))].sort(),
  }));

export const getSummary = () =>
  load((empty): StaffSummary => {
    const school = getSchool();
    const people = empty ? [] : active();
    const rows = people.map((m) => row(m, []));
    const today = people.map((m) => statusOn(m.id, TODAY_ISO));
    const count = (s: DayStatus) => today.filter((x) => x === s).length;
    const head = headcount(school);
    return {
      active: people.length,
      teachers: people.filter((m) => m.category === "teacher").length,
      others: people.filter((m) => m.category !== "teacher").length,
      incomplete: rows.filter((r) => r.missing.length > 0).length,
      contractsEnding: rows.filter(isContractSoon).length,
      inToday: count("present") + count("late"),
      onLeave: count("leave"),
      absent: count("absent"),
      notMarked: count("notMarked"),
      uncovered: staffToday(school, coverFor).uncovered,
      pendingLeave: pendingLeaveCount(),
      students: head.students,
      studentsPerTeacher: head.teachers ? head.students / head.teachers : 0,
    };
  });

export const getAbsentees = () =>
  load((): Absentee[] => {
    const window = lastSchoolDays(FREQUENT_WINDOW);
    return active()
      .map((m) => ({ m, ...tally(m.id, window) }))
      .filter(
        (x) => x.absences >= FREQUENT_ABSENCES || x.lates >= FREQUENT_LATES,
      )
      .sort((a, b) => b.absences - a.absences || b.lates - a.lates)
      .map((x) => ({
        id: x.m.id,
        name: x.m.name,
        designation: x.m.designation,
        absences: x.absences,
        lates: x.lates,
        window: window.length,
      }));
  });

// ---------------------------------------------------------------------------
// Attendance
// ---------------------------------------------------------------------------

const ORDER: Record<DayStatus, number> = {
  absent: 0,
  leave: 1,
  late: 2,
  notMarked: 3,
  present: 4,
};

function dayRow(m: StaffMember, day: string): DayRow | null {
  const status = statusOn(m.id, day);
  if (!status) return null;
  const rec = status === "leave" ? null : recordOf(m.id, day);
  const away = status === "absent" || status === "leave";
  const periods =
    m.category === "teacher" && away
      ? periodsOn(m.id, day)
      : { total: 0, uncovered: 0 };
  return {
    id: m.id,
    name: m.name,
    category: m.category,
    designation: m.designation,
    status,
    note: rec?.note ?? null,
    markedBy: rec?.markedBy ?? null,
    markedAt: rec?.markedAt ?? null,
    edited: rec?.edited ?? false,
    periods: periods.total,
    uncovered: periods.uncovered,
    coveredBy:
      day === now().date && away && m.category === "teacher"
        ? nameOf(coverFor(m.id).by)
        : null,
    leaveId: status === "leave" ? (leaveOn(m.id, day)?.id ?? null) : null,
  };
}

export const getDay = (day: string, status: Filters["today"]) =>
  load((empty): DayView => {
    const closedFor = nonSchoolReason(day);
    const all = empty
      ? []
      : active()
          .map((m) => dayRow(m, day))
          .filter((r): r is DayRow => r !== null);
    const count = (s: DayStatus) => all.filter((r) => r.status === s).length;
    const rows = all
      .filter((r) =>
        status === "all"
          ? true
          : status === "in"
            ? isIn(r.status)
            : r.status === status,
      )
      .sort(
        (a, b) =>
          ORDER[a.status] - ORDER[b.status] ||
          b.uncovered - a.uncovered ||
          a.name.localeCompare(b.name),
      );
    return {
      date: day,
      schoolDay: closedFor === null,
      closedFor: closedFor === "sunday" ? "sunday" : closedFor,
      counts: {
        present: count("present"),
        late: count("late"),
        absent: count("absent"),
        leave: count("leave"),
        notMarked: count("notMarked"),
        in: count("present") + count("late"),
        total: all.length,
      },
      rows,
    };
  });

export const getRegister = (month: string, status: Filters["today"]) =>
  load((): RegisterView => {
    const last = new Date(
      Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0),
    ).getUTCDate();
    const days = schoolDaysIn(`${month}-01`, `${month}-${pad2(last)}`).map(
      (d) => ({ date: d, day: Number(d.slice(8)) }),
    );
    const rows = active()
      .map((m) => {
        const cells = days.map((d) =>
          d.date > TODAY_ISO ? null : statusOn(m.id, d.date),
        );
        const n = (s: DayStatus) => cells.filter((c) => c === s).length;
        return {
          id: m.id,
          name: m.name,
          designation: m.designation,
          cells,
          present: n("present"),
          late: n("late"),
          absent: n("absent"),
          leave: n("leave"),
        };
      })
      .filter((r) =>
        status === "all" || status === "in"
          ? true
          : r.cells.some((c) => c === status),
      )
      .sort((a, b) => a.name.localeCompare(b.name));
    return { month, days, rows };
  });

export type SaveEntry = {
  staffId: string;
  status: AttendanceStatus;
  note: string | null;
};
export type SaveInput = { date: string; entries: SaveEntry[] };

/** The staff a day's sheet lists: who is employed, and not on approved leave. */
export const getMarkSheet = (day: string) =>
  load(() =>
    active()
      .map((m) => ({ m, status: statusOn(m.id, day) }))
      .filter((x) => x.status !== null && x.status !== "leave")
      .map(({ m, status }) => {
        const rec = recordOf(m.id, day);
        return {
          id: m.id,
          name: m.name,
          designation: m.designation,
          status: (rec?.status ?? null) as AttendanceStatus | null,
          note: rec?.note ?? null,
          marked: status !== "notMarked",
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name)),
  );

export async function saveAttendance(
  input: SaveInput,
  scope: Scope,
): Promise<MutationResult> {
  await delay();
  const clock = now();
  if (input.date > clock.date) return { ok: false, error: "futureDate" };
  if (nonSchoolReason(input.date)) return { ok: false, error: "notSchoolDay" };
  const c = core();
  const by = actorOf(scope);
  const at = `${clock.date}T${clock.time}:00+05:00`;
  let marked = 0;
  for (const e of input.entries) {
    const m = store().members.get(e.staffId);
    if (!m || m.status !== "active" || statusOn(m.id, input.date) === null)
      return { ok: false, error: "notFound" };
    if (leaveOn(m.id, input.date)) continue;
    const before = recordOf(m.id, input.date);
    if (before && before.status === e.status && before.note === e.note)
      continue;
    c.overrides.set(recordKey(m.id, input.date), {
      staffId: m.id,
      date: input.date,
      status: e.status,
      note: e.note,
      markedBy: by,
      markedAt: at,
      edited: before !== null,
    });
    if (before) {
      logAudit(
        by,
        m.id,
        "attendance_corrected",
        {
          date: input.date,
          from: before.status,
          to: e.status,
        },
        at,
      );
    } else marked++;
  }
  if (marked > 0)
    logAudit(
      by,
      by === "owner" ? "o-01" : by,
      "attendance_marked",
      {
        date: input.date,
        count: String(marked),
      },
      at,
    );
  return { ok: true, id: input.date };
}

// ---------------------------------------------------------------------------
// Leave
// ---------------------------------------------------------------------------

function balanceOf(
  staffId: string,
  type: LeaveType,
  on: string,
  ignore?: string,
): LeaveBalance {
  const from = yearStartOf(on);
  const mine = core().leaves.filter(
    (l) =>
      l.staffId === staffId &&
      l.type === type &&
      l.id !== ignore &&
      l.from >= from,
  );
  const sum = (s: LeaveRequest["status"]) =>
    mine.filter((l) => l.status === s).reduce((n, l) => n + l.days, 0);
  return {
    type,
    allowed: LEAVE_POLICY[type],
    used: sum("approved"),
    pending: sum("pending"),
  };
}

export const balancesOf = (staffId: string, on = TODAY_ISO) =>
  LEAVE_TYPES.map((t) => balanceOf(staffId, t, on));

/** Periods a person teaches on the school days of a range, and none of them covered: what approving would leave open. */
function uncoveredBetween(m: StaffMember, from: string, to: string) {
  if (m.category !== "teacher") return { total: 0, perDay: [] };
  const perDay = schoolDaysIn(from, to)
    .map((d) => ({ date: d, periods: periodsOn(m.id, d).uncovered }))
    .filter((x) => x.periods > 0);
  return { total: perDay.reduce((n, x) => n + x.periods, 0), perDay };
}

function leaveRow(l: LeaveRequest): LeaveRow {
  const m = store().members.get(l.staffId)!;
  return {
    ...l,
    staffName: m.name,
    designation: m.designation,
    uncoveredPeriods:
      l.status === "pending" || l.status === "approved"
        ? uncoveredBetween(m, l.from, l.to).total
        : 0,
  };
}

export const listLeave = (f: LeaveFilters) =>
  load((empty) => {
    const rows = (empty ? [] : core().leaves)
      .filter((l) => store().members.has(l.staffId))
      .filter((l) => f.status === "all" || l.status === f.status)
      .filter((l) => f.type === "all" || l.type === f.type)
      .filter(
        (l) =>
          !f.month || (monthOf(l.from) <= f.month && f.month <= monthOf(l.to)),
      )
      .sort((a, b) =>
        a.status === "pending" && b.status !== "pending"
          ? -1
          : b.status === "pending" && a.status !== "pending"
            ? 1
            : a.status === "pending"
              ? a.from.localeCompare(b.from)
              : b.from.localeCompare(a.from),
      )
      .map(leaveRow);
    return {
      rows,
      pending: core().leaves.filter((l) => l.status === "pending").length,
    };
  });

export const getLeaveRequest = (id: string, scope: Scope) =>
  load((): LeaveDetail | null => {
    const l = core().leaves.find((x) => x.id === id);
    if (!l) return null;
    const m = store().members.get(l.staffId)!;
    const cost = uncoveredBetween(m, l.from, l.to);
    return {
      ...leaveRow(l),
      decidedByName: l.decidedBy === "owner" ? null : nameOf(l.decidedBy),
      balance:
        l.type === "unpaid" ? null : balanceOf(l.staffId, l.type, l.from, l.id),
      clashes: core()
        .leaves.filter(
          (o) =>
            o.id !== l.id &&
            o.status === "approved" &&
            o.staffId !== l.staffId &&
            store().members.get(o.staffId)?.department === m.department &&
            o.from <= l.to &&
            o.to >= l.from,
        )
        .map((o) => ({
          staffId: o.staffId,
          name: nameOf(o.staffId) ?? "",
          from: o.from,
          to: o.to,
        })),
      perDay: cost.perDay,
      own: scope.staffId === l.staffId,
    };
  });

export type RecordLeaveInput = {
  staffId: string;
  type: LeaveType;
  from: string;
  to: string;
  reason: string;
};

/** Checks a request against the person's other leave and their balance. */
function checkLeave(
  l: Pick<LeaveRequest, "staffId" | "type" | "from" | "to" | "days">,
  ignore?: string,
): MutationResult | null {
  if (l.days === 0) return { ok: false, error: "noSchoolDays" };
  const clash = core().leaves.some(
    (o) =>
      o.id !== ignore &&
      o.staffId === l.staffId &&
      (o.status === "approved" || o.status === "pending") &&
      o.from <= l.to &&
      o.to >= l.from,
  );
  if (clash) return { ok: false, error: "overlap" };
  const allowed = LEAVE_POLICY[l.type];
  if (allowed !== null) {
    const b = balanceOf(l.staffId, l.type, l.from, ignore);
    if (b.used + l.days > allowed)
      return {
        ok: false,
        error: "overBalance",
        detail: String(Math.max(0, allowed - b.used)),
      };
  }
  return null;
}

export async function recordLeave(
  input: RecordLeaveInput,
  scope: Scope,
): Promise<MutationResult> {
  await delay();
  const m = store().members.get(input.staffId);
  if (!m || m.status !== "active") return { ok: false, error: "notFound" };
  if (scope.staffId === m.id) return { ok: false, error: "ownLeave" };
  if (input.to < input.from) return { ok: false, error: "invalid" };
  const l: LeaveRequest = {
    id: nextId("lr"),
    staffId: m.id,
    type: input.type,
    from: input.from,
    to: input.to,
    days: workingDays(input.from, input.to),
    reason: input.reason,
    status: "approved",
    requestedOn: now().date,
    decidedBy: actorOf(scope),
    decidedOn: now().date,
    decisionComment: null,
  };
  const bad = checkLeave(l);
  if (bad) return bad;
  core().leaves.push(l);
  logAudit(actorOf(scope), m.id, "leave_recorded", {
    type: l.type,
    from: l.from,
    to: l.to,
  });
  return { ok: true, id: l.id };
}

export type DecideInput = {
  decision: "approve" | "reject";
  comment: string | null;
};

export async function decideLeave(
  id: string,
  input: DecideInput,
  scope: Scope,
): Promise<MutationResult> {
  await delay();
  const l = core().leaves.find((x) => x.id === id);
  if (!l) return { ok: false, error: "notFound" };
  if (l.status !== "pending") return { ok: false, error: "notPending" };
  // Nobody decides their own leave.
  if (scope.staffId === l.staffId) return { ok: false, error: "ownLeave" };
  if (input.decision === "approve") {
    const bad = checkLeave(l, l.id);
    if (bad) return bad;
  }
  l.status = input.decision === "approve" ? "approved" : "rejected";
  l.decidedBy = actorOf(scope);
  l.decidedOn = now().date;
  l.decisionComment = input.comment;
  logAudit(
    actorOf(scope),
    l.staffId,
    input.decision === "approve" ? "leave_approved" : "leave_rejected",
    { type: l.type, from: l.from, to: l.to },
  );
  return { ok: true, id };
}

export async function cancelLeave(
  id: string,
  scope: Scope,
): Promise<MutationResult> {
  await delay();
  const l = core().leaves.find((x) => x.id === id);
  if (!l) return { ok: false, error: "notFound" };
  if (
    l.status !== "pending" &&
    !(l.status === "approved" && l.from > now().date)
  )
    return { ok: false, error: "notPending" };
  l.status = "cancelled";
  logAudit(actorOf(scope), l.staffId, "leave_cancelled", {
    type: l.type,
    from: l.from,
    to: l.to,
  });
  return { ok: true, id };
}

// ---------------------------------------------------------------------------
// People: add, edit, end employment
// ---------------------------------------------------------------------------

export type MemberInput = Omit<
  StaffMember,
  | "id"
  | "status"
  | "endedOn"
  | "endReason"
  | "endNotes"
  | "subjects"
  | "salaryPaisa"
> & { salaryRupees: number; subjects: string[] };

const PREFIX = { teacher: "t", administration: "o", support: "g" } as const;

export async function addStaff(
  input: MemberInput,
  scope: Scope,
): Promise<MutationResult> {
  await delay();
  const { salaryRupees, ...rest } = input;
  if (rest.cnic && members().some((m) => m.cnic === rest.cnic))
    return { ok: false, error: "invalid", detail: "cnic" };
  const prefix = PREFIX[rest.category];
  const next =
    Math.max(
      0,
      ...members()
        .filter((m) => m.id.startsWith(`${prefix}-`))
        .map((m) => Number(m.id.slice(2))),
    ) + 1;
  const id = `${prefix}-${pad2(next)}`;
  store().members.set(id, {
    ...rest,
    id,
    salaryPaisa: Math.round(salaryRupees) * 100,
    status: "active",
    endedOn: null,
    endReason: null,
    endNotes: null,
  });
  core().joined.set(id, {
    on: rest.joinedOn,
    teacher: rest.category === "teacher",
  });
  logAudit(actorOf(scope), id, "staff_added", { name: rest.name });
  return { ok: true, id };
}

export async function updateStaff(
  id: string,
  input: MemberInput,
  scope: Scope,
): Promise<MutationResult> {
  await delay();
  const cur = store().members.get(id);
  if (!cur) return { ok: false, error: "notFound" };
  const { salaryRupees, ...rest } = input;
  if (rest.cnic && members().some((m) => m.id !== id && m.cnic === rest.cnic))
    return { ok: false, error: "invalid", detail: "cnic" };
  // Category and id stay put: the id is how the Classes and Timetable pages know a teacher.
  store().members.set(id, {
    ...cur,
    ...rest,
    category: cur.category,
    salaryPaisa: Math.round(salaryRupees) * 100,
  });
  logAudit(actorOf(scope), id, "staff_updated", { name: rest.name });
  return { ok: true, id };
}

export const getEndImpact = (id: string) =>
  load((): EndImpact | null => {
    const m = store().members.get(id);
    if (!m) return null;
    const t = m.category === "teacher" ? teachingOf(id) : null;
    return {
      classTeacherOf: t?.classTeacherOf ?? [],
      sections: t ? new Set(t.lessons.map((x) => x.sectionId)).size : 0,
      weeklyPeriods: t?.weeklyPeriods ?? 0,
      pendingLeave: core().leaves.filter(
        (l) => l.staffId === id && l.status === "pending",
      ).length,
      hasLogin: hasLogin(id) !== "none" && hasLogin(id) !== "deactivated",
    };
  });

export type EndInput = {
  date: string;
  reason: EndReason;
  notes: string | null;
};

export async function endEmployment(
  id: string,
  input: EndInput,
  scope: Scope,
): Promise<MutationResult> {
  await delay();
  const m = store().members.get(id);
  if (!m) return { ok: false, error: "notFound" };
  if (m.status === "former") return { ok: false, error: "alreadyFormer" };
  if (scope.staffId === id) return { ok: false, error: "ownEmployment" };
  if (input.date > now().date) return { ok: false, error: "futureDate" };
  if (input.date < m.joinedOn) return { ok: false, error: "invalid" };
  m.status = "former";
  m.endedOn = input.date;
  m.endReason = input.reason;
  m.endNotes = input.notes;
  core().ended.set(id, input.date);
  // Leave still waiting or booked after the last day has no one to take it.
  for (const l of core().leaves) {
    if (
      l.staffId === id &&
      (l.status === "pending" ||
        (l.status === "approved" && l.from > input.date))
    )
      l.status = "cancelled";
  }
  logAudit(actorOf(scope), id, "employment_ended", {
    date: input.date,
    reason: input.reason,
  });
  // Their login goes with their job.
  deactivateByStaff(id);
  return { ok: true, id };
}

// ---------------------------------------------------------------------------
// Profile
// ---------------------------------------------------------------------------

const redact = (m: StaffMember, scope: Scope): StaffMember =>
  can("staff.view_salary", scope.role) ? m : { ...m, salaryPaisa: 0 };

function yearSummary(m: StaffMember): YearSummary {
  const days = YEAR_SCHOOL_DAYS.filter((d) => d <= TODAY_ISO);
  const s = { present: 0, late: 0, absent: 0, leave: 0, notMarked: 0 };
  let schoolDays = 0;
  for (const d of days) {
    const x = statusOn(m.id, d);
    if (!x) continue;
    schoolDays++;
    s[x]++;
  }
  const due = schoolDays - s.leave;
  return {
    schoolDays,
    ...s,
    rate: due > 0 ? (s.present + s.late) / due : null,
  };
}

export const getProfile = (id: string, scope: Scope) =>
  load((): Profile | null => {
    const m = store().members.get(id);
    if (!m) return null;
    const joined = Date.parse(m.joinedOn);
    const end = m.endedOn ? Date.parse(m.endedOn) : Date.parse(TODAY_ISO);
    return {
      member: redact(m, scope),
      today: m.status === "active" ? statusOn(id, TODAY_ISO) : null,
      missing: missingFields(m),
      year: yearSummary(m),
      yearsOfService: Math.max(0, (end - joined) / (365.25 * 86_400_000)),
      coveredBy:
        m.status === "active" && m.category === "teacher"
          ? nameOf(coverFor(id).by)
          : null,
    };
  });

export const getTeaching = (id: string) =>
  load((): Teaching | null => {
    const m = store().members.get(id);
    if (!m || m.category !== "teacher") return null;
    const t = teachingOf(id);
    return {
      ...t,
      min: WEEKLY_MIN,
      max: WEEKLY_MAX,
      status:
        t.weeklyPeriods === 0
          ? "none"
          : t.weeklyPeriods > WEEKLY_MAX
            ? "over"
            : t.weeklyPeriods < WEEKLY_MIN
              ? "under"
              : "ok",
    };
  });

export const getStaffMonth = (id: string, month: string) =>
  load(() => {
    const days = schoolDaysIn(`${month}-01`, `${month}-31`).filter(
      (d) => monthOf(d) === month && d <= TODAY_ISO,
    );
    return days.map((d) => {
      const status = statusOn(id, d);
      const rec = status === "leave" ? null : recordOf(id, d);
      return {
        date: d,
        status,
        note: rec?.note ?? null,
        edited: rec?.edited ?? false,
        leaveId: leaveOn(id, d)?.id ?? null,
      };
    });
  });

export const getStaffLeave = (id: string) =>
  load(() => ({
    balances: balancesOf(id),
    requests: core()
      .leaves.filter((l) => l.staffId === id)
      .sort((a, b) => b.from.localeCompare(a.from))
      .map((l) => ({
        ...l,
        decidedByName: l.decidedBy === "owner" ? null : nameOf(l.decidedBy),
      })),
  }));

export const getStaffAudit = (id: string) =>
  load(() =>
    core()
      .audit.filter((e) => e.staffId === id)
      .map((e) => ({
        ...e,
        byName: e.by === "owner" ? null : nameOf(e.by),
      })),
  );

/** Every person's name by id, for showing who marked or decided. */
export const getStaffNames = () =>
  load(() => new Map(members().map((m) => [m.id, m.name] as const)));

/** Names for the pickers: staff who can take leave or be marked. */
export const getStaffOptions = () =>
  load(() =>
    active()
      .map((m) => ({
        id: m.id,
        name: m.name,
        designation: m.designation,
        category: m.category,
      }))
      .sort((a, b) => a.name.localeCompare(b.name)),
  );

export const getMember = (id: string, scope: Scope) =>
  load(() => {
    const m = store().members.get(id);
    return m ? redact(m, scope) : null;
  });
