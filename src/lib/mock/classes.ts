// Classes and sections for the owner. Built on the same school as the dashboard
// (src/lib/mock/school.ts), so every count reconciles by construction. Only
// the things the school model does not hold live here: wings, rooms, capacities,
// class teachers and subjects. The API replaces this file; see docs/mock-contract-classes.md.
import {
  getSchool,
  classAttendance,
  classTrend,
  examsNow,
  TODAY,
  type School,
} from "./school.ts";

export * from "./classes-shared.ts";
import {
  NEAR_FULL,
  type ClassGroup,
  type ClassRoom,
  type Filters,
  type MutationResult,
  type Scope,
  type SectionStatus,
  type SectionView,
  type Teacher,
  type Wing,
} from "./classes-shared.ts";

type SectionConfig = {
  id: string;
  classId: string;
  name: string;
  teacherId: string | null;
  room: string;
  capacity: number;
};
type Metrics = {
  strength: number;
  boys: number;
  billed: number;
  collected: number;
  duesStudents: number;
  marked: boolean;
  present: number;
  trend: { date: string; rate: number }[];
};

type State = {
  school: School;
  classes: ClassRoom[];
  sections: SectionConfig[];
  teachers: Teacher[];
  metrics: Map<string, Metrics>;
  /** The school version the metrics were built for. */
  metricsVersion: number;
  /** Teacher of each subject in each seeded section, `${sectionId}:${subject}`. */
  subjectTeachers: Map<string, string>;
};

// ---------------------------------------------------------------------------
// The school
// ---------------------------------------------------------------------------

/** Seats per section when it is not listed: gives over, full, near-full and open sections. */
const CAPACITY: Record<string, number> = {
  "2-A": 68,
  "2-B": 62,
  "3-B": 60,
  "5-A": 68,
  "6-B": 62,
  "7-A": 60,
  "7-B": 72,
  "8-A": 72,
  "8-B": 60,
  "9-B": 68,
};
const DEFAULT_CAPACITY = 70;
const WITHOUT_TEACHER = new Set(["7-A", "10-B"]);

const SUBJECTS: Record<Wing, readonly string[]> = {
  primary: [
    "Urdu",
    "English",
    "Mathematics",
    "General Science",
    "Islamiat",
    "Social Studies",
  ],
  middle: [
    "Urdu",
    "English",
    "Mathematics",
    "Science",
    "Islamiat",
    "Social Studies",
    "Computer Science",
    "Drawing",
  ],
  secondary: [
    "Urdu",
    "English",
    "Mathematics",
    "Physics",
    "Chemistry",
    "Biology",
    "Islamiat",
    "Pakistan Studies",
  ],
};

const wingOf = (grade: number): Wing =>
  grade <= 5 ? "primary" : grade <= 8 ? "middle" : "secondary";

/** Small stable number from a string, for figures the school model does not hold. */
const hash = (text: string) =>
  [...text].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);

function computeMetrics(s: School) {
  const attendance = new Map(classAttendance(s).map((c) => [c.id, c]));
  const classOf = new Map(s.students.map((st) => [st.id, st.classId]));
  const out = new Map<string, Metrics>();
  for (const c of s.classes) {
    const a = attendance.get(c.id)!;
    const trend = classTrend(s, c.id);
    out.set(c.id, {
      strength: a.strength,
      boys: s.students.filter(
        (st) => st.classId === c.id && st.gender === "male",
      ).length,
      billed: 0,
      collected: 0,
      duesStudents: 0,
      marked: a.marked,
      present: a.present,
      // Today is part of the trend only once the class is marked.
      trend: a.marked ? trend : trend.slice(0, -1),
    });
  }
  const owing = new Map<string, Set<string>>();
  for (const i of s.invoices) {
    const m = out.get(classOf.get(i.studentId)!)!;
    if (i.monthIndex === s.currentMonth) {
      m.billed += i.amountPaisa;
      if (i.paidOn) m.collected += i.amountPaisa;
    }
    if (!i.paidOn) {
      const cid = classOf.get(i.studentId)!;
      owing.set(cid, (owing.get(cid) ?? new Set()).add(i.studentId));
    }
  }
  for (const [cid, ids] of owing) out.get(cid)!.duesStudents = ids.size;
  return out;
}

function seed(): State {
  const school = getSchool();
  const teachers = school.staff
    .filter((m) => m.role === "teacher")
    .map((m) => ({ id: m.id, name: m.name }));
  const classes: ClassRoom[] = Array.from(
    { length: school.classes.length === 0 ? 0 : 10 },
    (_, i) => ({
      id: `class-${i + 1}`,
      name: `Class ${i + 1}`,
      wing: wingOf(i + 1),
      order: i + 1,
    }),
  );
  let next = 0;
  const sections = school.classes.map((c, i) => ({
    id: c.id,
    classId: `class-${c.grade}`,
    name: c.name.split("-")[1]!,
    teacherId: WITHOUT_TEACHER.has(c.name)
      ? null
      : (teachers[next++]?.id ?? null),
    room: `Room ${c.grade * 10 + (i % 2) + 1}`,
    capacity: CAPACITY[c.name] ?? DEFAULT_CAPACITY,
  }));
  // Subjects go round the staff list in order, so every teacher gets about the same number.
  const subjectTeachers = new Map<string, string>();
  let turn = 0;
  for (const cfg of sections) {
    const wing = classes.find((c) => c.id === cfg.classId)!.wing;
    for (const subject of teachers.length ? SUBJECTS[wing] : []) {
      subjectTeachers.set(
        `${cfg.id}:${subject}`,
        teachers[turn++ % teachers.length]!.id,
      );
    }
  }
  return {
    school,
    classes,
    sections,
    teachers,
    metrics: computeMetrics(school),
    metricsVersion: school.version,
    subjectTeachers,
  };
}

/** Strengths, attendance and fees, rebuilt when students were admitted, moved or withdrawn. */
function metricsOf(st: State) {
  if (st.metricsVersion !== st.school.version) {
    st.metrics = computeMetrics(st.school);
    st.metricsVersion = st.school.version;
  }
  return st.metrics;
}

// One copy per server, shared by pages and actions.
const g = globalThis as unknown as { __hazriClasses?: State };
// A dev server keeps this across hot reloads: rebuild it when the code changed its shape.
const state = () =>
  (g.__hazriClasses = g.__hazriClasses?.subjectTeachers
    ? g.__hazriClasses
    : seed());

// ---------------------------------------------------------------------------
// Derivation
// ---------------------------------------------------------------------------

const ZERO: Metrics = {
  strength: 0,
  boys: 0,
  billed: 0,
  collected: 0,
  duesStudents: 0,
  marked: false,
  present: 0,
  trend: [],
};

export function statusOf(strength: number, capacity: number): SectionStatus {
  if (strength > capacity) return "over";
  if (strength === capacity) return "full";
  return strength / capacity >= NEAR_FULL ? "near" : "available";
}

function view(st: State, cfg: SectionConfig): SectionView {
  const cls = st.classes.find((c) => c.id === cfg.classId)!;
  const m = metricsOf(st).get(cfg.id) ?? ZERO;
  const boys = m.boys;
  return {
    id: cfg.id,
    classId: cls.id,
    className: cls.name,
    wing: cls.wing,
    name: cfg.name,
    label: `${cls.name}-${cfg.name}`,
    room: cfg.room,
    capacity: cfg.capacity,
    teacherId: cfg.teacherId,
    teacherName: st.teachers.find((t) => t.id === cfg.teacherId)?.name ?? null,
    strength: m.strength,
    boys,
    girls: m.strength - boys,
    status: statusOf(m.strength, cfg.capacity),
    marked: m.marked,
    present: m.present,
    attendanceRate: m.marked && m.strength ? m.present / m.strength : null,
    billedPaisa: m.billed,
    collectedPaisa: m.collected,
    feeRate: m.billed ? m.collected / m.billed : null,
    duesStudents: m.duesStudents,
  };
}

/** Each subject of a section with its teacher; teachers are picked from the staff list. */
function subjectsOf(st: State, v: SectionView) {
  const wing = v.wing;
  // A school with no teachers has no subject teachers to list.
  if (st.teachers.length === 0) return [];
  return SUBJECTS[wing].map((name, k) => {
    // A section added later has no seeded teachers yet, so it falls back to a stable pick.
    const id =
      st.subjectTeachers.get(`${v.id}:${name}`) ??
      st.teachers[(hash(v.id) + k * 7) % st.teachers.length]!.id;
    return {
      name,
      teacherId: id,
      teacherName: st.teachers.find((t) => t.id === id)!.name,
    };
  });
}

const allViews = (st: State) => st.sections.map((cfg) => view(st, cfg));

function inScope(st: State, v: SectionView, scope: Scope) {
  if (scope.role !== "teacher") return true;
  return (
    v.teacherId === scope.teacherId ||
    subjectsOf(st, v).some((s) => s.teacherId === scope.teacherId)
  );
}

// Synchronous reads for other mock modules (the timetable). They skip latency and scenarios.
export const peekSections = () => allViews(state());
export const peekSubjects = (v: SectionView) => subjectsOf(state(), v);
export const peekTeachers = () => state().teachers;
export const peekSchool = () => state().school;
export const peekWingSubjects = (wing: Wing) => SUBJECTS[wing];

// ---------------------------------------------------------------------------
// Async client (the mock adapter)
// ---------------------------------------------------------------------------

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Latency in development only; MOCK_SCENARIO=loading|error|empty for checking states. */
async function load<T>(pick: (st: State) => T): Promise<T> {
  const dev = process.env.NODE_ENV === "development";
  const scenario = dev ? process.env.MOCK_SCENARIO : undefined;
  if (dev) await sleep(scenario === "loading" ? 30_000 : 300);
  if (scenario === "error") throw new Error("Simulated error");
  const st = state();
  return pick(scenario === "empty" ? { ...st, classes: [], sections: [] } : st);
}

export const getTerm = () =>
  load(() => ({ year: "2026-27", term: 2, today: TODAY }));

export const getSummary = (scope: Scope) =>
  load((st) => {
    const rows = allViews(st).filter((v) => inScope(st, v, scope));
    const students = rows.reduce((n, v) => n + v.strength, 0);
    const capacity = rows.reduce((n, v) => n + v.capacity, 0);
    return {
      classes: new Set(rows.map((v) => v.classId)).size,
      sections: rows.length,
      students,
      averageStrength: rows.length ? students / rows.length : 0,
      capacityUsed: capacity ? students / capacity : 0,
      withTeacher: rows.filter((v) => v.teacherId).length,
    };
  });

export const getAttention = (scope: Scope) =>
  load((st) => {
    const rows = allViews(st).filter((v) => inScope(st, v, scope));
    return {
      noTeacher: rows.filter((v) => !v.teacherId).length,
      over: rows.filter((v) => v.status === "over").length,
      notMarked: rows.filter((v) => v.strength > 0 && !v.marked).length,
    };
  });

export const getStrengthByClass = (scope: Scope) =>
  load((st) => {
    const rows = allViews(st).filter((v) => inScope(st, v, scope));
    return st.classes
      .map((c) => {
        const mine = rows.filter((v) => v.classId === c.id);
        return {
          id: c.id,
          name: c.name,
          students: mine.reduce((n, v) => n + v.strength, 0),
          capacity: mine.reduce((n, v) => n + v.capacity, 0),
        };
      })
      .filter((c) => c.capacity > 0);
  });

const matches = (v: SectionView, f: Filters) => {
  const q = f.q.trim().toLowerCase();
  if (f.wing !== "all" && v.wing !== f.wing) return false;
  if (
    q &&
    ![v.label, v.teacherName ?? ""].some((t) => t.toLowerCase().includes(q))
  )
    return false;
  switch (f.status) {
    case "noTeacher":
      return !v.teacherId;
    case "over":
      return v.status === "over";
    case "nearFull":
      return v.status === "near" || v.status === "full";
    case "notMarked":
      return v.strength > 0 && !v.marked;
    default:
      return true;
  }
};

const sorters: Record<
  Filters["sort"],
  (a: SectionView, b: SectionView) => number
> = {
  order: () => 0,
  strength: (a, b) => b.strength - a.strength,
  attendance: (a, b) => (b.attendanceRate ?? -1) - (a.attendanceRate ?? -1),
  fees: (a, b) => (b.feeRate ?? -1) - (a.feeRate ?? -1),
};

export const listClasses = (f: Filters, scope: Scope) =>
  load((st) => {
    const all = allViews(st).filter((v) => inScope(st, v, scope));
    const groups: ClassGroup[] = st.classes
      .map((c) => {
        const mine = all.filter((v) => v.classId === c.id);
        return {
          ...c,
          sectionCount: mine.length,
          students: mine.reduce((n, v) => n + v.strength, 0),
          capacity: mine.reduce((n, v) => n + v.capacity, 0),
          rows: mine.filter((v) => matches(v, f)).sort(sorters[f.sort]),
        };
      })
      // A class with no sections yet still shows, unless a search or filter is active.
      .filter(
        (g) =>
          g.rows.length > 0 ||
          (g.sectionCount === 0 &&
            f.q === "" &&
            f.wing === "all" &&
            f.status === "all" &&
            scope.role !== "teacher"),
      )
      .sort((a, b) => a.order - b.order);
    return {
      groups,
      matching: groups.reduce((n, g) => n + g.rows.length, 0),
      classCount: st.classes.length,
    };
  });

const section = (st: State, id: string) => {
  const cfg = st.sections.find((s) => s.id === id);
  return cfg ? view(st, cfg) : null;
};

export const getSectionBrief = (id: string) => load((st) => section(st, id));

export const getSectionOverview = (id: string) =>
  load((st) => {
    const v = section(st, id);
    if (!v) return null;
    const latest = [...examsNow()]
      .filter((e) => e.status === "published" && e.appeared)
      .sort((a, b) => (a.date < b.date ? 1 : -1))[0];
    const order = st.classes.find((c) => c.id === v.classId)!.order;
    const graded =
      latest && order >= latest.grades[0] && order <= latest.grades[1];
    return {
      ...v,
      passRate:
        latest?.appeared && latest.passed !== undefined && graded
          ? latest.passed / latest.appeared
          : null,
      examName: latest?.name ?? null,
    };
  });

export const getSectionStudents = (id: string) =>
  load((st) => {
    const roll = st.school.students
      .filter((s) => s.classId === id)
      .sort((a, b) => (a.roll < b.roll ? -1 : 1));
    return {
      total: roll.length,
      first: roll.slice(0, 8).map((s) => ({
        id: s.id,
        roll: s.roll,
        name: s.name,
        phone: s.guardianPhone,
      })),
    };
  });

export const getSectionSubjects = (id: string) =>
  load((st) => {
    const v = section(st, id);
    return v ? subjectsOf(st, v) : [];
  });

export const getSectionAttendance = (id: string) =>
  load((st) => {
    const v = section(st, id);
    return v
      ? {
          marked: v.marked,
          present: v.present,
          strength: v.strength,
          trend: metricsOf(st).get(id)?.trend ?? [],
        }
      : null;
  });

export const getSectionFees = (id: string) => load((st) => section(st, id));

export const getFormOptions = () =>
  load((st) => {
    const labelOf = new Map(
      st.sections
        .filter((s) => s.teacherId)
        .map((s) => [s.teacherId!, view(st, s).label]),
    );
    return {
      classes: st.classes.map((c) => ({ id: c.id, name: c.name })),
      teachers: st.teachers.map((t) => ({
        id: t.id,
        name: t.name,
        sectionLabel: labelOf.get(t.id) ?? null,
      })),
    };
  });

// ---------------------------------------------------------------------------
// Mutations
// ---------------------------------------------------------------------------

const fail = (
  error: Extract<MutationResult, { ok: false }>["error"],
  detail?: string,
): MutationResult => ({ ok: false, error, detail });

const sameName = (a: string, b: string) =>
  a.trim().toLowerCase() === b.trim().toLowerCase();

/** A teacher leads one section: report who has them, or free them when `reassign` is set. */
function claimTeacher(
  st: State,
  teacherId: string | null,
  forSection: string,
  reassign: boolean,
) {
  if (!teacherId) return null;
  const other = st.sections.find(
    (s) => s.teacherId === teacherId && s.id !== forSection,
  );
  if (!other) return null;
  if (!reassign) return fail("teacherBusy", view(st, other).label);
  other.teacherId = null;
  return null;
}

type NewClass = {
  name: string;
  wing: Wing;
  order: number;
  sections?: { count: number; capacity: number };
};
let classSeq = 0;

/** The write behind createClass, without the wait. Onboarding creates a whole school's classes with it. */
export function addClass(input: NewClass): MutationResult {
  const st = state();
  if (st.classes.some((c) => sameName(c.name, input.name)))
    return fail("duplicate");
  const id = `class-${Date.now().toString(36)}-${(classSeq++).toString(36)}`;
  st.classes.push({
    id,
    name: input.name.trim(),
    wing: input.wing,
    order: input.order,
  });
  for (let i = 0; i < (input.sections?.count ?? 0); i++) {
    st.sections.push({
      id: `${id}-${i}`,
      classId: id,
      name: String.fromCharCode(65 + i),
      teacherId: null,
      room: "",
      capacity: input.sections!.capacity,
    });
  }
  return { ok: true, id };
}

export async function createClass(input: NewClass): Promise<MutationResult> {
  await sleep(process.env.NODE_ENV === "development" ? 300 : 0);
  return addClass(input);
}

/** A copy of the classes and sections; the returned function puts them back. Onboarding rolls back with it. */
export function snapshotClasses() {
  const st = state();
  const classes = st.classes.map((c) => ({ ...c }));
  const sections = st.sections.map((c) => ({ ...c }));
  return () => {
    st.classes = classes;
    st.sections = sections;
  };
}

export async function updateClass(
  id: string,
  input: { name: string; wing: Wing; order: number },
): Promise<MutationResult> {
  await sleep(process.env.NODE_ENV === "development" ? 300 : 0);
  const st = state();
  const cls = st.classes.find((c) => c.id === id);
  if (!cls) return fail("notFound");
  if (st.classes.some((c) => c.id !== id && sameName(c.name, input.name)))
    return fail("duplicate");
  Object.assign(cls, { ...input, name: input.name.trim() });
  return { ok: true, id };
}

export async function deleteClass(id: string): Promise<MutationResult> {
  await sleep(process.env.NODE_ENV === "development" ? 300 : 0);
  const st = state();
  if (!st.classes.some((c) => c.id === id)) return fail("notFound");
  if (st.sections.some((s) => s.classId === id)) return fail("hasSections");
  st.classes = st.classes.filter((c) => c.id !== id);
  return { ok: true, id };
}

export async function createSection(
  input: Omit<SectionConfig, "id">,
  reassign = false,
): Promise<MutationResult> {
  await sleep(process.env.NODE_ENV === "development" ? 300 : 0);
  const st = state();
  if (!st.classes.some((c) => c.id === input.classId)) return fail("notFound");
  if (
    st.sections.some(
      (s) => s.classId === input.classId && sameName(s.name, input.name),
    )
  )
    return fail("duplicate");
  const id = `${input.classId}-${Date.now().toString(36)}`;
  const busy = claimTeacher(st, input.teacherId, id, reassign);
  if (busy) return busy;
  st.sections.push({ ...input, id, name: input.name.trim() });
  return { ok: true, id };
}

export async function updateSection(
  id: string,
  input: Omit<SectionConfig, "id" | "classId">,
  reassign = false,
): Promise<MutationResult> {
  await sleep(process.env.NODE_ENV === "development" ? 300 : 0);
  const st = state();
  const cfg = st.sections.find((s) => s.id === id);
  if (!cfg) return fail("notFound");
  if (
    st.sections.some(
      (s) =>
        s.id !== id &&
        s.classId === cfg.classId &&
        sameName(s.name, input.name),
    )
  )
    return fail("duplicate");
  const busy = claimTeacher(st, input.teacherId, id, reassign);
  if (busy) return busy;
  Object.assign(cfg, { ...input, name: input.name.trim() });
  return { ok: true, id };
}

export async function deleteSection(id: string): Promise<MutationResult> {
  await sleep(process.env.NODE_ENV === "development" ? 300 : 0);
  const st = state();
  const v = section(st, id);
  if (!v) return fail("notFound");
  if (v.strength > 0) return fail("hasStudents", String(v.strength));
  st.sections = st.sections.filter((s) => s.id !== id);
  return { ok: true, id };
}

export async function assignTeacher(
  id: string,
  teacherId: string | null,
  reassign = false,
): Promise<MutationResult> {
  await sleep(process.env.NODE_ENV === "development" ? 300 : 0);
  const st = state();
  const cfg = st.sections.find((s) => s.id === id);
  if (!cfg) return fail("notFound");
  const busy = claimTeacher(st, teacherId, id, reassign);
  if (busy) return busy;
  cfg.teacherId = teacherId;
  return { ok: true, id };
}
