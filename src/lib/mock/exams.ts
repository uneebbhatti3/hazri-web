// Exams and results. One source for the exams pages, the dashboard's exam widgets, the
// calendar's exam days and the student profile's Results tab. Built on the shared school, the
// Classes mock (sections, subjects and their teachers) and the Students mock (who was enrolled
// when). Marks are derived lazily from a seeded function; entries and corrections are held in
// memory on top of it. Nothing derived is stored twice: totals, grades, results and positions are
// computed from the marks, and cached per exam until something changes.
// The API replaces this file; see docs/mock-contract-exams.md.
import { statusOn } from "./attendance-core.ts";
import { isSchoolDay, YEAR_SCHOOL_DAYS } from "./calendar.ts";
import { peekSections, peekSubjects } from "./classes.ts";
import type { SectionView } from "./classes-shared.ts";
import { now } from "./clock.ts";
import {
  ATTENTION_FAILED_SUBJECTS,
  ExamsError,
  GRADES,
  GRADING,
  LOW_SECTION_GAP,
  MAX_NAME,
  OVERDUE_DAYS,
  REASON_MIN,
  TOP_COUNT,
  UPCOMING_DAYS,
  WARNING_DAYS,
  WING_GRADES,
  gradeOf,
  isMark,
  round1,
  type Actor,
  type Analysis,
  type AttentionItem,
  type AuditEvent,
  type CardRow,
  type CellState,
  type ChildResult,
  type Exam,
  type ExamFilters,
  type ExamInput,
  type ExamRow,
  type ExamStatus,
  type ExamType,
  type GradeLetter,
  type MarksMatrix,
  type MarksSheet,
  type MatrixRow,
  type Page,
  type Paper,
  type PaperInput,
  type PassFigure,
  type Performer,
  type PublishCheck,
  type ReportCard,
  type ResultKind,
  type SaveMarksInput,
  type ScheduleView,
  type SectionStat,
  type Summary,
  type SubjectStat,
  type TabRow,
  type Tabulation,
  type TeacherPending,
  type Term,
  type Trend,
  type TrendGroup,
} from "./exams-shared.ts";
import { rand } from "./random.ts";
import { getSchool, type School } from "./school.ts";
import { brandingNow } from "./school-profile-store.ts";
import { peek as peekStudents } from "./students.ts";

export * from "./exams-shared.ts";

// ---------------------------------------------------------------------------
// The school's people
// ---------------------------------------------------------------------------

type Pupil = {
  id: string;
  name: string;
  roll: string;
  sectionId: string;
  grade: number;
  admittedOn: string;
  /** The day they left, or null while enrolled. */
  leftOn: string | null;
  guardianName: string;
  guardianPhone: string;
  /** Seed for everything derived about them. */
  seed: number;
  ability: number;
};

const gradeOfSection = (sectionId: string) => Number(sectionId.split("-")[1]);
const shortLabel = (sectionId: string) => sectionId.slice(2);

type PupilCache = {
  school: School;
  key: string;
  list: Pupil[];
  by: Map<string, Pupil>;
};
const pc = globalThis as unknown as { __hazriExamPupils?: PupilCache };

/** Everyone who has been in the school this year: current students and those who have left. */
function pupils() {
  const school = getSchool();
  const key = `${school.version}:${school.withdrawals.length}:${school.students.length}`;
  const cur = pc.__hazriExamPupils;
  if (cur && cur.school === school && cur.key === key) return cur;
  const { store } = peekStudents();
  const guardianOf = (id: string) => {
    const gid = store.profiles.get(id)?.guardianIds[0];
    const g = gid ? store.guardians.get(gid) : undefined;
    return { name: g?.name ?? "", phone: g?.phone ?? "" };
  };
  const list: Pupil[] = [];
  for (const s of school.students) {
    const g = guardianOf(s.id);
    list.push({
      id: s.id,
      name: s.name,
      roll: s.roll,
      sectionId: s.classId,
      grade: gradeOfSection(s.classId),
      admittedOn: s.admittedOn,
      leftOn: null,
      guardianName: g.name,
      guardianPhone: g.phone || s.guardianPhone,
      seed: s.index,
      ability: rand(s.index, 300),
    });
  }
  for (const f of store.former.values()) {
    const g = guardianOf(f.id);
    const seed = 100_000 + Number(f.id.slice(2));
    list.push({
      id: f.id,
      name: f.name,
      roll: f.roll,
      sectionId: f.sectionId,
      grade: gradeOfSection(f.sectionId),
      admittedOn: store.profiles.get(f.id)?.admittedOn ?? "2021-04-10",
      leftOn: f.withdrawal.date,
      guardianName: g.name,
      guardianPhone: g.phone,
      seed,
      ability: rand(seed, 300),
    });
  }
  const next = { school, key, list, by: new Map(list.map((p) => [p.id, p])) };
  pc.__hazriExamPupils = next;
  return next;
}

/** Who was on the roll on a date: admitted by then and not yet withdrawn. */
const enrolledOn = (p: Pupil, date: string) =>
  p.admittedOn <= date && (p.leftOn === null || p.leftOn >= date);

// ---------------------------------------------------------------------------
// Exams, papers and the store
// ---------------------------------------------------------------------------

type Seed = {
  id: string;
  name: string;
  type: ExamType;
  term: Term;
  grades: number[];
  start: string;
  status: ExamStatus;
  publishedOn: string | null;
  /** Marks exist for every student (the exam has been marked). */
  derive: boolean;
  /** Share of those who appeared that pass. */
  passRate: number;
  /** Students who sat none of the papers. */
  dna: number;
};

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

const SEEDS: readonly Seed[] = [
  {
    id: "e-15",
    name: "August monthly test",
    type: "monthly",
    term: 1,
    grades: range(1, 5),
    start: "2026-08-17",
    status: "published",
    publishedOn: "2026-08-28",
    derive: true,
    passRate: 0.93,
    dna: 1,
  },
  {
    id: "e-16",
    name: "August monthly test",
    type: "monthly",
    term: 1,
    grades: range(6, 10),
    start: "2026-08-18",
    status: "published",
    publishedOn: "2026-08-29",
    derive: true,
    passRate: 0.89,
    dna: 2,
  },
  {
    id: "e-18",
    name: "September monthly test",
    type: "monthly",
    term: 1,
    grades: range(1, 5),
    start: "2026-09-14",
    status: "published",
    publishedOn: "2026-09-25",
    derive: true,
    passRate: 0.94,
    dna: 1,
  },
  {
    id: "e-19",
    name: "September monthly test",
    type: "monthly",
    term: 1,
    grades: range(6, 10),
    start: "2026-09-14",
    status: "published",
    publishedOn: "2026-09-25",
    derive: true,
    passRate: 0.91,
    dna: 2,
  },
  {
    id: "e-20",
    name: "First term examination",
    type: "term",
    term: 1,
    grades: range(1, 10),
    start: "2026-10-12",
    status: "published",
    publishedOn: "2026-10-30",
    derive: true,
    passRate: 0.92,
    dna: 3,
  },
  {
    id: "e-21",
    name: "November monthly test",
    type: "monthly",
    term: 2,
    grades: range(6, 10),
    start: "2026-11-24",
    status: "published",
    publishedOn: "2026-12-04",
    derive: true,
    // 562 of 618 passed (90.9%), and every one of the 618 sat the test.
    passRate: 562 / 618,
    dna: 0,
  },
  {
    id: "e-22",
    name: "November monthly test",
    type: "monthly",
    term: 2,
    grades: range(1, 5),
    start: "2026-11-25",
    status: "ready",
    publishedOn: null,
    derive: true,
    passRate: 0.92,
    dna: 1,
  },
  {
    id: "e-23",
    name: "Science practical",
    type: "practical",
    term: 2,
    grades: [9, 10],
    start: "2026-12-05",
    status: "ready",
    publishedOn: null,
    derive: true,
    passRate: 0.9,
    dna: 0,
  },
  {
    id: "e-24",
    name: "Second term examination",
    type: "term",
    term: 2,
    grades: range(1, 10),
    start: "2026-12-15",
    status: "draft",
    publishedOn: null,
    derive: false,
    passRate: 0,
    dna: 0,
  },
  {
    id: "e-25",
    name: "Urdu dictation",
    type: "dictation",
    term: 2,
    grades: [1, 2, 3],
    start: "2026-12-17",
    status: "draft",
    publishedOn: null,
    derive: false,
    passRate: 0,
    dna: 0,
  },
];

const SCIENCE = [
  "General Science",
  "Science",
  "Physics",
  "Chemistry",
  "Biology",
];
/** The subjects of a class, from the Classes data. */
function classSubjects(grade: number): string[] {
  const sec = peekSections().find((s) => gradeOfSection(s.id) === grade);
  return sec ? peekSubjects(sec).map((s) => s.name) : [];
}

/** The subjects an exam of this type tests in a class. */
export function examSubjects(type: ExamType, grade: number) {
  const all = classSubjects(grade);
  if (type === "dictation") return all.filter((s) => s === "Urdu");
  if (type === "practical") return all.filter((s) => SCIENCE.includes(s));
  return all;
}

/** Total marks, pass marks, start time and length for a paper of this type. */
export function paperDefaults(type: ExamType) {
  const total =
    type === "term"
      ? 100
      : type === "monthly"
        ? 50
        : type === "practical"
          ? 25
          : 20;
  return {
    totalMarks: total,
    passMarks: Math.ceil((total * GRADING.passPercent) / 100),
    durationMin:
      type === "term"
        ? 120
        : type === "monthly"
          ? 60
          : type === "practical"
            ? 90
            : 30,
    start: type === "dictation" ? "11:30" : "09:00",
  };
}

type Entry = { marks: number | null; by: string; at: string };

type Store = {
  school: School;
  exams: Exam[];
  papers: Paper[];
  derive: Map<string, Seed>;
  /** `${paperId}|${pupilId}` */
  entries: Map<string, Entry>;
  /** `${examId}|${sectionId}|${subject}` */
  completed: Set<string>;
  /** `${examId}|${pupilId}` */
  remarks: Map<string, string>;
  audit: AuditEvent[];
  version: number;
  nextExam: number;
  nextPaper: number;
  nextAudit: number;
  tabs: Map<string, { key: string; tab: ExamTab }>;
};

const g = globalThis as unknown as { __hazriExams?: Store };

function nextSchoolDay(date: string, after = false) {
  let t = Date.parse(`${date}T12:00:00Z`) + (after ? 86_400_000 : 0);
  while (!isSchoolDay(new Date(t).toISOString().slice(0, 10))) t += 86_400_000;
  return new Date(t).toISOString().slice(0, 10);
}

/** `count` consecutive school days from a date. */
function schoolDaysFrom(date: string, count: number) {
  const out: string[] = [];
  let d = nextSchoolDay(date);
  while (out.length < count) {
    out.push(d);
    d = nextSchoolDay(d, true);
  }
  return out;
}

function seedPapers(seed: Seed, nextId: () => string): Paper[] {
  const def = paperDefaults(seed.type);
  const out: Paper[] = [];
  const add = (grade: number, subject: string, date: string) =>
    out.push({
      id: nextId(),
      examId: seed.id,
      grade,
      subject,
      date,
      start: def.start,
      durationMin: def.durationMin,
      totalMarks: def.totalMarks,
      passMarks: def.passMarks,
    });
  for (const grade of seed.grades) {
    const subjects = examSubjects(seed.type, grade);
    if (seed.id === "e-24") {
      // The second term examination is not fully scheduled: classes 1 to 5 are done, 6 to 8
      // have half their papers and 9 and 10 have none yet.
      const take = grade <= 5 ? subjects.length : grade <= 8 ? 4 : 0;
      schoolDaysFrom(seed.start, take).forEach((d, i) =>
        add(grade, subjects[i]!, d),
      );
    } else if (seed.type === "dictation") {
      subjects.forEach((s) => add(grade, s, seed.start));
    } else {
      schoolDaysFrom(seed.start, subjects.length).forEach((d, i) =>
        add(grade, subjects[i]!, d),
      );
    }
  }
  return out;
}

function build(): Store {
  const school = getSchool();
  let paperNo = 0;
  const nextId = () => `p-${++paperNo}`;
  const papers: Paper[] = [];
  const exams: Exam[] = [];
  for (const s of SEEDS) {
    const made = seedPapers(s, nextId);
    papers.push(...made);
    exams.push({
      id: s.id,
      name: s.name,
      type: s.type,
      term: s.term,
      grades: s.grades,
      startDate: s.start,
      endDate: made.reduce((m, p) => (p.date > m ? p.date : m), s.start),
      status: s.status,
      publishedOn: s.publishedOn,
    });
  }
  return {
    school,
    exams,
    papers,
    derive: new Map(SEEDS.filter((s) => s.derive).map((s) => [s.id, s])),
    entries: new Map(),
    completed: new Set(),
    remarks: new Map(),
    audit: [],
    version: 0,
    nextExam: 26,
    nextPaper: paperNo + 1,
    nextAudit: 1,
    tabs: new Map(),
  };
}

/** One copy per server, rebuilt when the school was rebuilt. */
function store(): Store {
  const cur = g.__hazriExams;
  if (cur && cur.school === getSchool()) return cur;
  const next = build();
  g.__hazriExams = next;
  publishView(next);
  return next;
}

/** Everything that changed: the caches go and the dashboard's view is refreshed. */
function touch(st: Store) {
  st.version++;
  publishView(st);
}

/** Loads the store, which registers the exam view the dashboard reads. */
export const ensureExams = () => void store();

/** Resets the store to its seeded state. For tests. */
export function resetExamsStore() {
  g.__hazriExams = undefined;
  pc.__hazriExamPupils = undefined;
  store();
}

// The dashboard and the Classes page read exam summaries from the school module, which cannot
// import this one. This registers a view of the current exams for it.
function publishView(st: Store) {
  const today = now().date;
  const cutoff = new Date(Date.parse(`${today}T12:00:00Z`) - 60 * 86_400_000)
    .toISOString()
    .slice(0, 10);
  const list = st.exams
    .filter((e) => e.status !== "published" || e.startDate >= cutoff)
    .map((e) => {
      const fig = e.status === "published" ? figure(st, e) : null;
      return {
        id: e.id,
        name: e.name,
        grades: [Math.min(...e.grades), Math.max(...e.grades)] as [
          number,
          number,
        ],
        date: e.startDate,
        status: e.status,
        appeared: fig?.appeared,
        passed: fig?.passed,
      };
    });
  const days = [
    ...new Set(
      st.papers
        .filter((p) => list.some((e) => e.id === p.examId))
        .map((p) => p.date),
    ),
  ].sort();
  (
    globalThis as unknown as {
      __hazriExamsView?: () => { list: typeof list; days: string[] };
    }
  ).__hazriExamsView = () => ({ list, days });
}

// ---------------------------------------------------------------------------
// Sections, teachers and who owns what
// ---------------------------------------------------------------------------

type Pair = {
  sectionId: string;
  section: SectionView;
  paper: Paper;
  teacherId: string;
  teacherName: string;
};

const sectionsOf = (exam: Exam) =>
  peekSections().filter((s) => exam.grades.includes(gradeOfSection(s.id)));

const papersOf = (st: Store, examId: string) =>
  st.papers.filter((p) => p.examId === examId);

function pairsOf(st: Store, exam: Exam): Pair[] {
  const papers = papersOf(st, exam.id);
  const out: Pair[] = [];
  for (const section of sectionsOf(exam)) {
    const subjects = peekSubjects(section);
    for (const paper of papers) {
      if (paper.grade !== gradeOfSection(section.id)) continue;
      const t = subjects.find((s) => s.name === paper.subject);
      out.push({
        sectionId: section.id,
        section,
        paper,
        teacherId: t?.teacherId ?? "",
        teacherName: t?.teacherName ?? "",
      });
    }
  }
  return out;
}

const pairKey = (examId: string, sectionId: string, subject: string) =>
  `${examId}|${sectionId}|${subject}`;

// ---------------------------------------------------------------------------
// Marks: derived lazily, overridden by entries
// ---------------------------------------------------------------------------

const hashOf = (text: string) =>
  [...text].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
const half = (n: number) => Math.round(n * 2) / 2;

/** How hard a subject is: the same for every exam. */
const difficulty = (subject: string) =>
  (rand(hashOf(subject), 310) - 0.5) * 0.14;
/** A small effect for each section. */
const sectionEffect = (sectionId: string) =>
  (rand(hashOf(sectionId), 311) - 0.5) * 0.1;

type Fate = {
  kind: "pass" | "fail" | "dna";
  failing: Set<string>;
  absent: Set<string>;
};

/** Who passes, who fails (and in which subjects) and who sat nothing, fixed for the exam. */
function fates(st: Store, exam: Exam, seed: Seed, roll: Pupil[]) {
  const num = Number(exam.id.slice(2));
  const out = new Map<string, Fate>();
  const byRand = [...roll].sort(
    (a, b) => rand(a.seed, num, 304) - rand(b.seed, num, 304),
  );
  const dna = new Set(byRand.slice(0, seed.dna).map((p) => p.id));
  const rest = roll.filter((p) => !dna.has(p.id));
  const key = (p: Pupil) =>
    p.ability +
    sectionEffect(p.sectionId) * 2 +
    (rand(p.seed, num, 303) - 0.5) * 0.4;
  rest.sort((a, b) => key(a) - key(b));
  const failCount = Math.round((1 - seed.passRate) * rest.length);
  const papers = papersOf(st, exam.id);
  rest.forEach((p, i) => {
    if (i >= failCount) {
      out.set(p.id, { kind: "pass", failing: new Set(), absent: new Set() });
      return;
    }
    const mine = papers
      .filter((x) => x.grade === p.grade)
      .sort(
        (a, b) =>
          rand(p.seed, hashOf(a.id), 305) - rand(p.seed, hashOf(b.id), 305),
      );
    const r = rand(p.seed, num, 306);
    const k = Math.min(
      mine.length,
      r < 0.5 ? 1 : r < 0.78 ? 2 : r < 0.92 ? 3 : 4,
    );
    const failing = new Set(mine.slice(0, k).map((x) => x.id));
    const absent = new Set<string>();
    if (rand(p.seed, num, 307) < 0.15 && failing.size)
      absent.add([...failing][0]!);
    out.set(p.id, { kind: "fail", failing, absent });
  });
  for (const id of dna)
    out.set(id, { kind: "dna", failing: new Set(), absent: new Set() });
  return out;
}

/** Derived mark of a pupil in a paper, for an exam that has been marked. */
function derived(p: Pupil, paper: Paper, fate: Fate): number | null {
  if (fate.kind === "dna" || fate.absent.has(paper.id)) return null;
  const total = paper.totalMarks;
  const noise = (rand(p.seed, hashOf(paper.id), 308) - 0.5) * 0.16;
  const base =
    0.5 +
    p.ability * 0.38 +
    difficulty(paper.subject) +
    sectionEffect(p.sectionId) +
    noise;
  const pct = Math.min(0.99, Math.max(0.2, base));
  if (fate.failing.has(paper.id)) {
    const r = rand(p.seed, hashOf(paper.id), 309);
    return Math.max(0, half(paper.passMarks - 0.5 - r * paper.passMarks * 0.7));
  }
  const floor =
    paper.passMarks + 0.5 + rand(p.seed, hashOf(paper.id), 312) * total * 0.1;
  return Math.min(total, half(Math.max(pct * total, floor)));
}

// ---------------------------------------------------------------------------
// The tabulation of an exam, cached
// ---------------------------------------------------------------------------

type CalcCell = {
  paperId: string;
  marks: number | null;
  absent: boolean;
  entered: boolean;
  pass: boolean;
  by: string;
  at: string;
};
type CalcRow = {
  pupil: Pupil;
  cells: CalcCell[];
  total: number;
  max: number;
  percent: number;
  grade: GradeLetter;
  result: ResultKind;
  missing: number;
  absentPapers: number;
  failed: string[];
  positionSection: number | null;
  positionClass: number | null;
};
type ExamTab = {
  /** Aggregates computed once per version of the exam. */
  memo: Map<string, unknown>;
  roll: Pupil[];
  rows: Map<string, CalcRow>;
  papers: Paper[];
  missing: number;
};

const tabKey = (st: Store, exam: Exam) =>
  `${st.version}:${st.school.version}:${exam.status}:${exam.grades.join(",")}`;

function tabOf(st: Store, exam: Exam): ExamTab {
  const key = tabKey(st, exam);
  const hit = st.tabs.get(exam.id);
  if (hit && hit.key === key) return hit.tab;

  const roll = pupils()
    .list.filter(
      (p) => exam.grades.includes(p.grade) && enrolledOn(p, exam.startDate),
    )
    .sort((a, b) =>
      a.sectionId === b.sectionId
        ? a.roll.localeCompare(b.roll)
        : a.sectionId.localeCompare(b.sectionId, "en", { numeric: true }),
    );
  const papers = papersOf(st, exam.id);
  const seed = st.derive.get(exam.id);
  const fate = seed ? fates(st, exam, seed, roll) : null;
  const subjectOf = new Map(papers.map((p) => [p.id, p.subject]));
  const rows = new Map<string, CalcRow>();
  let missing = 0;

  for (const p of roll) {
    const mine = papers.filter((x) => x.grade === p.grade);
    const cells: CalcCell[] = mine.map((paper) => {
      const o = st.entries.get(`${paper.id}|${p.id}`);
      if (o)
        return {
          paperId: paper.id,
          marks: o.marks,
          absent: o.marks === null,
          entered: true,
          pass: o.marks !== null && o.marks >= paper.passMarks,
          by: o.by,
          at: o.at,
        };
      if (fate && seed) {
        const f = fate.get(p.id)!;
        const m = derived(p, paper, f);
        return {
          paperId: paper.id,
          marks: m,
          absent: m === null,
          entered: true,
          pass: m !== null && m >= paper.passMarks,
          by: "",
          at: `${paper.date}T15:00:00+05:00`,
        };
      }
      return {
        paperId: paper.id,
        marks: null,
        absent: false,
        entered: false,
        pass: false,
        by: "",
        at: "",
      };
    });
    let total = 0;
    let max = 0;
    let absentPapers = 0;
    let miss = 0;
    const failed: string[] = [];
    mine.forEach((paper, i) => {
      const c = cells[i]!;
      if (!c.entered) {
        miss++;
        return;
      }
      max += paper.totalMarks;
      if (c.absent) {
        absentPapers++;
        failed.push(subjectOf.get(paper.id)!);
      } else {
        total += c.marks!;
        if (!c.pass) failed.push(subjectOf.get(paper.id)!);
      }
    });
    missing += miss;
    const enteredCount = mine.length - miss;
    const percent = max ? round1((total / max) * 100) : 0;
    const result: ResultKind =
      enteredCount === 0
        ? "pending"
        : absentPapers === enteredCount
          ? "didNotAppear"
          : failed.length
            ? "fail"
            : "pass";
    rows.set(p.id, {
      pupil: p,
      cells,
      total,
      max,
      percent,
      grade: gradeOf(percent),
      result,
      missing: miss,
      absentPapers,
      failed,
      positionSection: null,
      positionClass: null,
    });
  }

  // Positions among those who appeared; equal percentages share a position.
  const position = (
    group: CalcRow[],
    field: "positionSection" | "positionClass",
  ) => {
    const sorted = group
      .filter((r) => r.result === "pass" || r.result === "fail")
      .sort((a, b) => b.percent - a.percent);
    let last = 0;
    sorted.forEach((r, i) => {
      if (i > 0 && sorted[i - 1]!.percent === r.percent) r[field] = last;
      else {
        last = i + 1;
        r[field] = last;
      }
    });
  };
  const all = [...rows.values()];
  const bySection = new Map<string, CalcRow[]>();
  const byClass = new Map<number, CalcRow[]>();
  for (const r of all) {
    bySection.set(r.pupil.sectionId, [
      ...(bySection.get(r.pupil.sectionId) ?? []),
      r,
    ]);
    byClass.set(r.pupil.grade, [...(byClass.get(r.pupil.grade) ?? []), r]);
  }
  for (const group of bySection.values()) position(group, "positionSection");
  for (const group of byClass.values()) position(group, "positionClass");

  const tab = { memo: new Map<string, unknown>(), roll, rows, papers, missing };
  st.tabs.set(exam.id, { key, tab });
  return tab;
}

function memo<T>(tab: ExamTab, key: string, make: () => T): T {
  if (!tab.memo.has(key)) tab.memo.set(key, make());
  return tab.memo.get(key) as T;
}

/** Pass figures of an exam: who appeared and who passed. */
function figure(st: Store, exam: Exam, grades?: readonly number[]): PassFigure {
  return memo(
    tabOf(st, exam),
    `figure:${grades?.join(",") ?? ""}:${exam.status}`,
    () => figureOf(st, exam, grades),
  );
}

function figureOf(
  st: Store,
  exam: Exam,
  grades?: readonly number[],
): PassFigure {
  const rows = [...tabOf(st, exam).rows.values()].filter(
    (r) => !grades || grades.includes(r.pupil.grade),
  );
  const appeared = rows.filter(
    (r) => r.result === "pass" || r.result === "fail",
  );
  const passed = appeared.filter((r) => r.result === "pass").length;
  const entered = rows.some((r) => r.result !== "pending");
  return {
    rate: entered && appeared.length ? passed / appeared.length : null,
    passed,
    appeared: appeared.length,
    provisional: exam.status !== "published",
  };
}

const average = (st: Store, exam: Exam, grades?: readonly number[]) =>
  memo(tabOf(st, exam), `average:${grades?.join(",") ?? ""}`, () =>
    averageOf(st, exam, grades),
  );

const averageOf = (st: Store, exam: Exam, grades?: readonly number[]) => {
  const rows = [...tabOf(st, exam).rows.values()].filter(
    (r) =>
      (r.result === "pass" || r.result === "fail") &&
      (!grades || grades.includes(r.pupil.grade)),
  );
  return rows.length
    ? rows.reduce((n, r) => n + r.percent, 0) / rows.length
    : 0;
};

// ---------------------------------------------------------------------------
// Pair state
// ---------------------------------------------------------------------------

function pairState(st: Store, exam: Exam, pair: Pair, tab: ExamTab) {
  const roll = tab.roll.filter((p) => p.sectionId === pair.sectionId);
  let entered = 0;
  let updated = "";
  for (const p of roll) {
    const row = tab.rows.get(p.id)!;
    const cell = row.cells.find((c) => c.paperId === pair.paper.id);
    if (cell?.entered) {
      entered++;
      if (cell.at > updated) updated = cell.at;
    }
  }
  const seeded = st.derive.has(exam.id);
  const complete =
    roll.length > 0 &&
    entered === roll.length &&
    (seeded ||
      st.completed.has(pairKey(exam.id, pair.sectionId, pair.paper.subject)));
  const state: CellState = complete
    ? "complete"
    : entered > 0
      ? "inProgress"
      : "notStarted";
  return { state, entered, total: roll.length, updatedAt: updated || null };
}

function progressOf(st: Store, exam: Exam) {
  const tab = tabOf(st, exam);
  const pairs = pairsOf(st, exam);
  let done = 0;
  for (const p of pairs)
    if (pairState(st, exam, p, tab).state === "complete") done++;
  return { done, total: pairs.length };
}

function pendingByTeacher(st: Store, exam: Exam): TeacherPending[] {
  const tab = tabOf(st, exam);
  const by = new Map<string, TeacherPending>();
  for (const pair of pairsOf(st, exam)) {
    if (pairState(st, exam, pair, tab).state === "complete") continue;
    const cur = by.get(pair.teacherId) ?? {
      id: pair.teacherId,
      name: pair.teacherName,
      pending: 0,
      sections: [],
    };
    cur.pending++;
    cur.sections.push(`${shortLabel(pair.sectionId)} ${pair.paper.subject}`);
    by.set(pair.teacherId, cur);
  }
  return [...by.values()].sort((a, b) => b.pending - a.pending);
}

function incompleteClasses(st: Store, exam: Exam) {
  const papers = papersOf(st, exam.id);
  return exam.grades.filter((grade) => {
    const subjects = examSubjects(exam.type, grade);
    return subjects.some(
      (s) => !papers.some((p) => p.grade === grade && p.subject === s),
    );
  });
}

// ---------------------------------------------------------------------------
// Permissions
// ---------------------------------------------------------------------------

function need(actor: Actor, ...perms: Parameters<Actor["can"]>[0][]) {
  if (!perms.some((p) => actor.can(p))) throw new ExamsError("EXAMS_FORBIDDEN");
}

function getExam(st: Store, id: string) {
  const exam = st.exams.find((e) => e.id === id);
  if (!exam) throw new ExamsError("EXAMS_NOT_FOUND");
  return exam;
}

/** A student or parent sees published exams and their own children only. */
function ownPupil(actor: Actor, pupilId: string) {
  if (!actor.studentIds?.includes(pupilId))
    throw new ExamsError("EXAMS_FORBIDDEN");
}

const audit = (
  st: Store,
  examId: string,
  by: string,
  action: AuditEvent["action"],
  detail: string,
  reason: string | null = null,
) => {
  st.audit.push({
    id: `a-${st.nextAudit++}`,
    examId,
    at: `${now().date}T${now().time}:00+05:00`,
    by,
    action,
    detail,
    reason,
  });
};
const actorName = (actor: Actor) =>
  actor.role === "teacher"
    ? (getSchool().staff.find((s) => s.id === actor.staffId)?.name ??
      actor.staffId)
    : actor.role;

export const auditEvents = (examId: string) =>
  store().audit.filter((a) => a.examId === examId);

// ---------------------------------------------------------------------------
// Reads: the overview
// ---------------------------------------------------------------------------

const daysFrom = (from: string, to: string) =>
  Math.round(
    (Date.parse(`${to}T12:00:00Z`) - Date.parse(`${from}T12:00:00Z`)) /
      86_400_000,
  );

function rowOf(st: Store, exam: Exam, actor: Actor): ExamRow {
  const today = now().date;
  const progress = progressOf(st, exam);
  const papers = papersOf(st, exam.id).length;
  const incomplete = incompleteClasses(st, exam);
  const tab = tabOf(st, exam);
  const hasEntries = [...st.entries.keys()].some((k) =>
    papersOf(st, exam.id).some((p) => k.startsWith(`${p.id}|`)),
  );
  const mine =
    actor.role === "teacher"
      ? pairsOf(st, exam).filter(
          (p) =>
            p.teacherId === actor.staffId &&
            pairState(st, exam, p, tab).state !== "complete",
        ).length
      : null;
  const start = daysFrom(today, exam.startDate);
  return {
    ...exam,
    papers,
    scheduleComplete: incomplete.length === 0 && papers > 0,
    progress,
    result: figure(st, exam),
    mine,
    startsSoon: exam.status === "draft" && start >= 0 && start <= WARNING_DAYS,
    overdue:
      exam.status === "draft" &&
      progress.done < progress.total &&
      daysFrom(exam.endDate, today) > OVERDUE_DAYS,
    canDelete: exam.status === "draft" && !hasEntries,
  };
}

const STATUS_ORDER: Record<ExamStatus, number> = {
  draft: 0,
  ready: 1,
  published: 2,
};

/** Exams for the table: filtered, sorted and paged on the server. */
export function listExams(actor: Actor, f: ExamFilters): Page<ExamRow> {
  need(actor, "exams.view");
  const st = store();
  let rows = st.exams
    .filter((e) => (f.status === "all" ? true : e.status === f.status))
    .filter((e) => (f.type === "all" ? true : e.type === f.type))
    .filter((e) => (f.term === "all" ? true : e.term === f.term))
    .filter((e) => (f.grade === null ? true : e.grades.includes(f.grade)))
    .filter((e) =>
      f.q ? e.name.toLowerCase().includes(f.q.toLowerCase()) : true,
    )
    .map((e) => rowOf(st, e, actor));
  // A teacher sees the exams where they have marks to enter.
  if (actor.role === "teacher")
    rows = rows.filter((r) => teacherHas(st, r, actor.staffId));
  const dir = f.dir === "asc" ? 1 : -1;
  const value = (r: ExamRow) =>
    f.sort === "name"
      ? r.name.toLowerCase()
      : f.sort === "status"
        ? STATUS_ORDER[r.status]
        : f.sort === "progress"
          ? r.progress.total
            ? r.progress.done / r.progress.total
            : 0
          : f.sort === "result"
            ? (r.result.rate ?? -1)
            : r.startDate;
  rows.sort((a, b) => {
    const x = value(a);
    const y = value(b);
    return (x < y ? -1 : x > y ? 1 : a.id < b.id ? -1 : 1) * dir;
  });
  const pages = Math.max(1, Math.ceil(rows.length / f.pageSize));
  const page = Math.min(Math.max(1, f.page), pages);
  return {
    rows: rows.slice((page - 1) * f.pageSize, page * f.pageSize),
    total: rows.length,
    page,
    pages,
    pageSize: f.pageSize,
  };
}

/** Whether a teacher has a subject-section in this exam. */
function teacherHas(st: Store, row: Exam, staffId: string) {
  return pairsOf(st, row).some((p) => p.teacherId === staffId);
}

export function examSummary(actor: Actor): Summary {
  need(actor, "exams.view");
  const st = store();
  const today = now().date;
  const mineOnly = actor.role === "teacher";
  const visible = st.exams.filter(
    (e) => !mineOnly || teacherHas(st, e, actor.staffId),
  );
  const active = visible.filter((e) => e.status === "draft");
  let sections = 0;
  const teachers = new Set<string>();
  for (const e of active) {
    const tab = tabOf(st, e);
    for (const p of pairsOf(st, e)) {
      if (mineOnly && p.teacherId !== actor.staffId) continue;
      if (pairState(st, e, p, tab).state !== "complete") {
        sections++;
        teachers.add(p.teacherId);
      }
    }
  }
  const upcoming = visible
    .filter((e) => e.status !== "published")
    .filter((e) => {
      const d = daysFrom(today, e.startDate);
      return d >= 0 && d <= UPCOMING_DAYS;
    })
    .sort((a, b) => (a.startDate < b.startDate ? -1 : 1));
  const latest = st.exams
    .filter((e) => e.status === "published")
    .sort((a, b) => (a.publishedOn! < b.publishedOn! ? 1 : -1))[0];
  const fig = latest ? figure(st, latest) : null;
  return {
    ready: visible.filter((e) => e.status === "ready").length,
    pending: { sections, teachers: teachers.size },
    upcoming: {
      count: upcoming.length,
      next: upcoming[0]
        ? {
            id: upcoming[0].id,
            name: upcoming[0].name,
            date: upcoming[0].startDate,
          }
        : null,
    },
    latest:
      latest && fig && fig.rate !== null
        ? {
            id: latest.id,
            name: latest.name,
            rate: fig.rate,
            passed: fig.passed,
            appeared: fig.appeared,
          }
        : null,
  };
}

export function attentionItems(actor: Actor): AttentionItem[] {
  need(actor, "exams.view");
  if (actor.role === "teacher") return [];
  const st = store();
  const out: AttentionItem[] = [];
  for (const e of st.exams) {
    if (e.status === "ready")
      out.push({
        kind: "ready",
        examId: e.id,
        name: e.name,
        startDate: e.startDate,
      });
  }
  for (const e of st.exams) {
    const row = rowOf(st, e, actor);
    if (row.overdue)
      out.push({
        kind: "overdue",
        examId: e.id,
        name: e.name,
        startDate: e.startDate,
        teachers: pendingByTeacher(st, e).map((t) => ({
          id: t.id,
          name: t.name,
          pending: t.pending,
        })),
      });
  }
  for (const e of st.exams) {
    if (e.status !== "draft") continue;
    const start = daysFrom(now().date, e.startDate);
    const missing = incompleteClasses(st, e).length;
    if (start >= 0 && start <= WARNING_DAYS && missing > 0)
      out.push({
        kind: "schedule",
        examId: e.id,
        name: e.name,
        startDate: e.startDate,
        incompleteClasses: missing,
      });
  }
  return out;
}

export function performanceTrend(actor: Actor, group: TrendGroup): Trend {
  need(actor, "exams.view_analysis", "exams.view");
  if (actor.role === "teacher") throw new ExamsError("EXAMS_FORBIDDEN");
  const st = store();
  const grades = group === "all" ? undefined : WING_GRADES[group];
  const points = st.exams
    .filter((e) => e.status === "published")
    .filter((e) => !grades || e.grades.some((g) => grades.includes(g)))
    .sort((a, b) => (a.startDate < b.startDate ? -1 : 1))
    .slice(-6)
    .map((e) => {
      const f = figure(st, e, grades);
      return {
        examId: e.id,
        name: e.name,
        date: e.startDate,
        passRate: round1((f.rate ?? 0) * 100),
        average: round1(average(st, e, grades)),
      };
    });
  const a = points[points.length - 2];
  const b = points[points.length - 1];
  return {
    points,
    change:
      a && b
        ? {
            passRate: round1(b.passRate - a.passRate),
            average: round1(b.average - a.average),
          }
        : null,
  };
}

export function getExamRow(actor: Actor, id: string): ExamRow {
  need(actor, "exams.view");
  const st = store();
  return rowOf(st, getExam(st, id), actor);
}

export function examOptions() {
  return store().exams.map((e) => ({ id: e.id, name: e.name }));
}

/** The overview as CSV for export. */
export function exportExams(actor: Actor, f: ExamFilters) {
  need(actor, "exams.view");
  const rows = listExams(actor, { ...f, page: 1, pageSize: 1000 }).rows;
  const cell = (v: string | number) => `"${String(v).replaceAll('"', '""')}"`;
  const head = [
    "Exam",
    "Type",
    "Term",
    "Classes",
    "Start",
    "End",
    "Status",
    "Entered",
    "Subject-sections",
    "Pass rate",
    "Result",
  ];
  const lines = rows.map((r) =>
    [
      r.name,
      r.type,
      r.term,
      r.grades.join(" "),
      r.startDate,
      r.endDate,
      r.status,
      r.progress.done,
      r.progress.total,
      r.result.rate === null ? "" : round1(r.result.rate * 100),
      r.result.provisional ? "provisional" : "final",
    ]
      .map(cell)
      .join(","),
  );
  return [head.map(cell).join(","), ...lines].join("\n");
}

// ---------------------------------------------------------------------------
// Reads: the workspace
// ---------------------------------------------------------------------------

export function scheduleOf(actor: Actor, id: string): ScheduleView {
  need(actor, "exams.view");
  const st = store();
  const exam = getExam(st, id);
  const papers = papersOf(st, id);
  const subjects: Record<number, string[]> = {};
  const classes = exam.grades
    .slice()
    .sort((a, b) => a - b)
    .map((grade) => {
      subjects[grade] = examSubjects(exam.type, grade);
      const mine = papers
        .filter((p) => p.grade === grade)
        .sort((a, b) => (a.date + a.start < b.date + b.start ? -1 : 1));
      return {
        grade,
        papers: mine,
        missing: subjects[grade]!.filter(
          (s) => !mine.some((p) => p.subject === s),
        ),
      };
    });
  return {
    exam,
    classes,
    complete: classes.filter((c) => c.missing.length === 0).length,
    subjects,
    editable: actor.can("exams.schedule") && exam.status === "draft",
  };
}

/** Date sheets of the exams that are not published yet, for printing. */
export function dateSheets(actor: Actor, ids?: string[]) {
  need(actor, "exams.view");
  const st = store();
  const chosen =
    ids ?? st.exams.filter((e) => e.status !== "published").map((e) => e.id);
  return chosen.map((id) => scheduleOf(actor, id));
}

export function marksMatrix(actor: Actor, id: string): MarksMatrix {
  need(actor, "exams.view");
  const st = store();
  const exam = getExam(st, id);
  const tab = tabOf(st, exam);
  const pairs = pairsOf(st, exam);
  const subjects = [...new Set(papersOf(st, id).map((p) => p.subject))];
  const rows: MatrixRow[] = sectionsOf(exam).map((section) => ({
    sectionId: section.id,
    label: shortLabel(section.id),
    grade: gradeOfSection(section.id),
    cells: subjects.map((subject) => {
      const pair = pairs.find(
        (p) => p.sectionId === section.id && p.paper.subject === subject,
      );
      if (!pair)
        return {
          subject,
          state: "none" as CellState,
          entered: 0,
          total: 0,
          teacherId: "",
          teacherName: "",
          updatedAt: null,
          mine: false,
        };
      const s = pairState(st, exam, pair, tab);
      return {
        subject,
        state: s.state,
        entered: s.entered,
        total: s.total,
        teacherId: pair.teacherId,
        teacherName: pair.teacherName,
        updatedAt: s.updatedAt,
        mine: canEnter(actor, exam, pair.teacherId),
      };
    }),
  }));
  return {
    exam,
    subjects,
    rows,
    teachers: pendingByTeacher(st, exam),
    progress: progressOf(st, exam),
  };
}

/** Who may enter or correct marks in a subject-section right now. */
function canEnter(actor: Actor, exam: Exam, teacherId: string) {
  if (actor.can("exams.correct_marks")) return true;
  return (
    actor.can("exams.enter_marks") &&
    actor.staffId === teacherId &&
    exam.status === "draft"
  );
}

export function marksSheet(
  actor: Actor,
  id: string,
  sectionId: string,
  subject: string,
): MarksSheet {
  need(actor, "exams.view");
  const st = store();
  const exam = getExam(st, id);
  const pair = pairsOf(st, exam).find(
    (p) => p.sectionId === sectionId && p.paper.subject === subject,
  );
  if (!pair) throw new ExamsError("EXAMS_NOT_FOUND");
  const tab = tabOf(st, exam);
  const rows = tab.roll
    .filter((p) => p.sectionId === sectionId)
    .map((p) => {
      const cell = tab.rows
        .get(p.id)!
        .cells.find((c) => c.paperId === pair.paper.id)!;
      return {
        pupilId: p.id,
        name: p.name,
        roll: p.roll,
        marks: cell.marks,
        absent: cell.entered && cell.absent,
        entered: cell.entered,
      };
    });
  return {
    exam,
    sectionId,
    sectionLabel: pair.section.label,
    subject,
    teacherId: pair.teacherId,
    teacherName: pair.teacherName,
    paper: pair.paper,
    rows,
    complete: pairState(st, exam, pair, tab).state === "complete",
    canEdit: canEnter(actor, exam, pair.teacherId),
    needsReason: exam.status !== "draft",
  };
}

/** The sections whose results the actor may open, with their class teachers. */
export function resultSections(actor: Actor, id: string) {
  need(actor, "exams.view");
  const st = store();
  const exam = getExam(st, id);
  return sectionsOf(exam)
    .filter((s) => actor.role !== "teacher" || s.teacherId === actor.staffId)
    .map((s) => ({
      id: s.id,
      label: shortLabel(s.id),
      grade: gradeOfSection(s.id),
      classTeacherId: s.teacherId,
      classTeacherName: s.teacherName,
    }));
}

export function tabulation(
  actor: Actor,
  id: string,
  sectionId: string,
): Tabulation {
  need(actor, "exams.view");
  const st = store();
  const exam = getExam(st, id);
  const section = sectionsOf(exam).find((s) => s.id === sectionId);
  if (!section) throw new ExamsError("EXAMS_NOT_FOUND");
  const isClassTeacher = section.teacherId === actor.staffId;
  if (actor.role === "teacher" && !isClassTeacher)
    throw new ExamsError("EXAMS_FORBIDDEN");
  const tab = tabOf(st, exam);
  const papers = tab.papers.filter(
    (p) => p.grade === gradeOfSection(sectionId),
  );
  const calc = tab.roll
    .filter((p) => p.sectionId === sectionId)
    .map((p) => tab.rows.get(p.id)!);
  const rows: TabRow[] = calc.map((r) => ({
    pupilId: r.pupil.id,
    name: r.pupil.name,
    roll: r.pupil.roll,
    cells: r.cells.map(({ paperId, marks, absent, entered, pass }) => ({
      paperId,
      marks,
      absent,
      entered,
      pass,
    })),
    total: r.total,
    max: r.max,
    percent: r.percent,
    grade: r.grade,
    positionSection: r.positionSection,
    positionClass: r.positionClass,
    result: r.result,
    missing: r.missing,
    absentPapers: r.absentPapers,
    failedSubjects: r.failed.length,
  }));
  const missing = rows.reduce((n, r) => n + r.missing, 0);
  const remarks: Record<string, string> = {};
  for (const p of calc) {
    const t = st.remarks.get(`${id}|${p.pupil.id}`);
    if (t) remarks[p.pupil.id] = t;
  }
  const elevated = actor.role === "owner" || actor.role === "principal";
  return {
    exam,
    sectionId,
    sectionLabel: section.label,
    papers,
    rows,
    missing,
    provisional: exam.status !== "published" || missing > 0,
    classTeacherId: section.teacherId,
    classTeacherName: section.teacherName,
    canEditRemarks:
      actor.can("exams.edit_remarks") && (elevated || isClassTeacher),
    canPrint:
      actor.can("exams.print_report_cards") &&
      (elevated || (isClassTeacher && exam.status === "published")),
    remarks,
  };
}

const attendanceFor = (exam: Exam, p: Pupil) => {
  const school = getSchool();
  const student = school.students.find((s) => s.id === p.id);
  const from = exam.term === 1 ? "2026-04-01" : "2026-10-01";
  const to = exam.endDate < now().date ? exam.endDate : now().date;
  if (!student) return { attendance: null, period: { from, to } };
  const counts = { present: 0, late: 0, absent: 0, leave: 0, days: 0 };
  for (const d of YEAR_SCHOOL_DAYS) {
    if (d < from || d > to) continue;
    const s = statusOn(school, student, d);
    if (!s) continue;
    counts[s]++;
    counts.days++;
  }
  return { attendance: counts, period: { from, to } };
};

export function reportCard(
  actor: Actor,
  id: string,
  pupilId: string,
): ReportCard {
  const st = store();
  const exam = getExam(st, id);
  const own = actor.studentIds !== null;
  if (own) {
    need(actor, "exams.view_own_result");
    ownPupil(actor, pupilId);
    if (exam.status !== "published")
      throw new ExamsError("EXAMS_NOT_PUBLISHED");
  } else {
    need(actor, "exams.view");
  }
  const tab = tabOf(st, exam);
  const r = tab.rows.get(pupilId);
  if (!r) throw new ExamsError("EXAMS_NOT_FOUND");
  const section = peekSections().find((s) => s.id === r.pupil.sectionId);
  const elevated = actor.role === "owner" || actor.role === "principal";
  if (actor.role === "teacher") {
    if (section?.teacherId !== actor.staffId)
      throw new ExamsError("EXAMS_FORBIDDEN");
    if (exam.status !== "published")
      throw new ExamsError("EXAMS_NOT_PUBLISHED");
  }
  if (!own && !elevated && exam.status !== "published")
    throw new ExamsError("EXAMS_NOT_PUBLISHED");
  const sectionRows = tab.roll
    .filter((p) => p.sectionId === r.pupil.sectionId)
    .map((p) => tab.rows.get(p.id)!);
  const classRows = tab.roll
    .filter((p) => p.grade === r.pupil.grade)
    .map((p) => tab.rows.get(p.id)!);
  const papers = tab.papers.filter((p) => p.grade === r.pupil.grade);
  const rows: CardRow[] = papers.map((paper, i) => {
    const c = r.cells[i]!;
    const peers = classRows
      .map((x) => x.cells[i]!)
      .filter((x) => x.entered && x.marks !== null);
    const percent =
      c.entered && c.marks !== null
        ? round1((c.marks / paper.totalMarks) * 100)
        : null;
    return {
      subject: paper.subject,
      total: paper.totalMarks,
      passMarks: paper.passMarks,
      obtained: c.entered ? c.marks : null,
      absent: c.entered && c.absent,
      percent,
      grade: percent === null ? null : gradeOf(percent),
      classAverage: peers.length
        ? round1(peers.reduce((n, x) => n + x.marks!, 0) / peers.length)
        : null,
      pass: c.entered && c.pass,
    };
  });
  const att = attendanceFor(exam, r.pupil);
  return {
    exam,
    school: brandingNow(),
    pupil: {
      id: r.pupil.id,
      name: r.pupil.name,
      roll: r.pupil.roll,
      sectionId: r.pupil.sectionId,
      sectionLabel: section?.label ?? shortLabel(r.pupil.sectionId),
      guardianName: r.pupil.guardianName,
    },
    rows,
    total: r.total,
    max: r.max,
    percent: r.percent,
    grade: r.grade,
    positionSection: r.positionSection,
    positionClass: r.positionClass,
    sectionSize: sectionRows.filter(
      (x) => x.result === "pass" || x.result === "fail",
    ).length,
    classSize: classRows.filter(
      (x) => x.result === "pass" || x.result === "fail",
    ).length,
    result: r.result,
    attendance: att.attendance,
    attendancePeriod: att.period,
    remark: st.remarks.get(`${id}|${pupilId}`) ?? null,
    provisional: exam.status !== "published" || r.missing > 0,
    classTeacher: section?.teacherName ?? null,
  };
}

/** Report cards for a section, for printing. */
export function reportCards(actor: Actor, id: string, sectionId: string) {
  const t = tabulation(actor, id, sectionId);
  if (!t.canPrint) throw new ExamsError("EXAMS_FORBIDDEN");
  return t.rows.map((r) => reportCard(actor, id, r.pupilId));
}

export function analysis(actor: Actor, id: string): Analysis {
  need(actor, "exams.view_analysis");
  const st = store();
  const exam = getExam(st, id);
  return memo(tabOf(st, exam), "analysis", () => analyse(st, exam));
}

function analyse(st: Store, exam: Exam): Analysis {
  const tab = tabOf(st, exam);
  const all = [...tab.rows.values()];
  const appeared = all.filter(
    (r) => r.result === "pass" || r.result === "fail",
  );
  const passed = appeared.filter((r) => r.result === "pass").length;
  const avg = appeared.length
    ? appeared.reduce((n, r) => n + r.percent, 0) / appeared.length
    : 0;

  const grades = (
    [...GRADING.bands.map((b) => b.grade), GRADING.failGrade] as GradeLetter[]
  ).map((grade) => ({
    grade,
    count: appeared.filter((r) => r.grade === grade).length,
  }));

  const examRate = appeared.length ? passed / appeared.length : 0;
  const sections: SectionStat[] = sectionsOf(exam).map((s) => {
    const rows = appeared.filter((r) => r.pupil.sectionId === s.id);
    const p = rows.filter((r) => r.result === "pass").length;
    const rate = rows.length ? p / rows.length : 0;
    return {
      sectionId: s.id,
      label: shortLabel(s.id),
      grade: gradeOfSection(s.id),
      appeared: rows.length,
      passed: p,
      rate,
      average: rows.length
        ? round1(rows.reduce((n, r) => n + r.percent, 0) / rows.length)
        : 0,
      low: rows.length > 0 && rate < examRate - LOW_SECTION_GAP,
    };
  });

  const bySubject = new Map<string, number[]>();
  const passBy = new Map<string, number>();
  for (const r of appeared) {
    tab.papers
      .filter((p) => p.grade === r.pupil.grade)
      .forEach((paper, i) => {
        const c = r.cells[i]!;
        if (!c.entered) return;
        const pct = c.marks === null ? 0 : (c.marks / paper.totalMarks) * 100;
        bySubject.set(paper.subject, [
          ...(bySubject.get(paper.subject) ?? []),
          pct,
        ]);
        if (c.pass)
          passBy.set(paper.subject, (passBy.get(paper.subject) ?? 0) + 1);
      });
  }
  const subjects: SubjectStat[] = [...bySubject.entries()].map(
    ([subject, list]) => ({
      subject,
      average: round1(list.reduce((n, x) => n + x, 0) / list.length),
      rate: (passBy.get(subject) ?? 0) / list.length,
      highest: round1(Math.max(...list)),
      lowest: round1(Math.min(...list)),
      weak: false,
    }),
  );
  const subjAvg = subjects.length
    ? subjects.reduce((n, s) => n + s.average, 0) / subjects.length
    : 0;
  [...subjects]
    .sort((a, b) => a.average - b.average)
    .slice(0, 3)
    .forEach((s) => {
      if (s.average < subjAvg - 1) s.weak = true;
    });

  const top = exam.grades
    .slice()
    .sort((a, b) => a - b)
    .map((grade) => ({
      grade,
      performers: appeared
        .filter((r) => r.pupil.grade === grade && r.positionClass !== null)
        .sort(
          (a, b) =>
            a.positionClass! - b.positionClass! ||
            a.pupil.roll.localeCompare(b.pupil.roll),
        )
        .slice(0, TOP_COUNT)
        .map<Performer>((r) => ({
          pupilId: r.pupil.id,
          name: r.pupil.name,
          sectionLabel: shortLabel(r.pupil.sectionId),
          percent: r.percent,
          grade: r.grade,
          position: r.positionClass!,
        })),
    }));

  const attention = appeared
    .filter((r) => r.failed.length >= ATTENTION_FAILED_SUBJECTS)
    .sort((a, b) => b.failed.length - a.failed.length || a.percent - b.percent)
    .map((r) => ({
      pupilId: r.pupil.id,
      name: r.pupil.name,
      sectionLabel: shortLabel(r.pupil.sectionId),
      failed: r.failed,
      absentPapers: r.absentPapers,
      guardianName: r.pupil.guardianName,
      guardianPhone: r.pupil.guardianPhone,
    }));

  // The previous exam of the same type that overlaps these classes.
  const prev = st.exams
    .filter(
      (e) =>
        e.id !== exam.id &&
        e.status === "published" &&
        e.type === exam.type &&
        e.startDate < exam.startDate &&
        e.grades.some((g) => exam.grades.includes(g)),
    )
    .sort((a, b) => (a.startDate < b.startDate ? 1 : -1))[0];
  const pf = prev ? figure(st, prev, exam.grades) : null;

  return {
    exam,
    appeared: appeared.length,
    absent: all.filter((r) => r.result === "didNotAppear").length,
    passed,
    failed: appeared.length - passed,
    passRate: examRate,
    average: round1(avg),
    grades,
    sections,
    subjects,
    top,
    attention,
    previous:
      prev && pf && pf.rate !== null
        ? {
            id: prev.id,
            name: prev.name,
            passRate: pf.rate,
            average: round1(average(st, prev, exam.grades)),
          }
        : null,
    missing: tab.missing,
  };
}

export const gradingSettings = () => GRADING;

export function publishCheck(actor: Actor, id: string): PublishCheck {
  need(actor, "exams.view");
  const st = store();
  const exam = getExam(st, id);
  const tab = tabOf(st, exam);
  const progress = progressOf(st, exam);
  let invalid = 0;
  for (const r of tab.rows.values())
    r.cells.forEach((c, i) => {
      const paper = tab.papers.filter((p) => p.grade === r.pupil.grade)[i]!;
      if (c.entered && c.marks !== null && !isMark(c.marks, paper.totalMarks))
        invalid++;
    });
  const missing =
    tab.missing +
    (progress.total - progress.done > 0 && tab.missing === 0
      ? progress.total - progress.done
      : 0);
  const marks = { ok: missing === 0 && progress.total > 0, missing };
  const valid = { ok: invalid === 0, invalid };
  const grading = { ok: GRADING.bands.length > 0 && GRADING.passPercent > 0 };
  return { marks, valid, grading, ok: marks.ok && valid.ok && grading.ok };
}

/** What a student or parent sees: published results of their own children. */
export function myResults(actor: Actor): ChildResult[] {
  need(actor, "exams.view_own_result");
  const st = store();
  const out: ChildResult[] = [];
  for (const exam of st.exams.filter((e) => e.status === "published")) {
    const tab = tabOf(st, exam);
    for (const id of actor.studentIds ?? []) {
      const r = tab.rows.get(id);
      if (!r) continue;
      out.push({
        exam,
        pupilId: id,
        pupilName: r.pupil.name,
        sectionLabel: shortLabel(r.pupil.sectionId),
        percent: r.percent,
        grade: r.grade,
        result: r.result,
        positionSection: r.positionSection,
      });
    }
  }
  return out.sort((a, b) => (a.exam.startDate < b.exam.startDate ? 1 : -1));
}

/** The student profile's Results tab: published exams for their class, newest first. */
export function studentResults(studentId: string) {
  const st = store();
  const exams = st.exams
    .filter((e) => e.status === "published")
    .sort((a, b) => (a.startDate < b.startDate ? 1 : -1));
  const rows = exams
    .map((exam) => {
      const r = tabOf(st, exam).rows.get(studentId);
      return r ? { exam, r } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);
  if (rows.length === 0) return null;
  const latest = rows[0]!;
  const papers = tabOf(st, latest.exam).papers.filter(
    (p) => p.grade === latest.r.pupil.grade,
  );
  return {
    exams: rows.map(({ exam, r }) => ({
      id: exam.id,
      name: exam.name,
      date: exam.startDate,
      percent: r.percent / 100,
      grade: r.grade,
    })),
    latest: papers.map((paper, i) => ({
      subject: paper.subject,
      marks: latest.r.cells[i]?.marks ?? 0,
      total: paper.totalMarks,
    })),
  };
}

// ---------------------------------------------------------------------------
// Writes
// ---------------------------------------------------------------------------

function checkExamInput(st: Store, input: ExamInput, ignoreId?: string) {
  const name = input.name.trim();
  if (!name || name.length > MAX_NAME)
    throw new ExamsError("EXAMS_INVALID", "name", { field: "name" });
  if (
    input.grades.length === 0 ||
    input.grades.some((g) => !GRADES.includes(g as never))
  )
    throw new ExamsError("EXAMS_INVALID", "grades", { field: "grades" });
  if (!isSchoolDay(input.startDate))
    throw new ExamsError("EXAMS_DATE_NOT_SCHOOL_DAY", "start", {
      field: "startDate",
    });
  if (!isSchoolDay(input.endDate))
    throw new ExamsError("EXAMS_DATE_NOT_SCHOOL_DAY", "end", {
      field: "endDate",
    });
  if (input.endDate < input.startDate)
    throw new ExamsError("EXAMS_DATE_ORDER", "", { field: "endDate" });
  const clash = st.exams.some(
    (e) =>
      e.id !== ignoreId &&
      e.term === input.term &&
      e.name.trim().toLowerCase() === name.toLowerCase() &&
      e.grades.some((g) => input.grades.includes(g)),
  );
  if (clash) throw new ExamsError("EXAMS_NAME_TAKEN", "", { field: "name" });
  return name;
}

const timeToMin = (t: string) =>
  Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));

function checkClash(
  st: Store,
  paper: Omit<Paper, "id" | "examId">,
  ignoreId?: string,
) {
  const a = timeToMin(paper.start);
  const b = a + paper.durationMin;
  const clash = st.papers.some(
    (p) =>
      p.id !== ignoreId &&
      p.grade === paper.grade &&
      p.date === paper.date &&
      timeToMin(p.start) < b &&
      a < timeToMin(p.start) + p.durationMin,
  );
  if (clash) throw new ExamsError("EXAMS_PAPER_CLASH", "", { field: "start" });
}

/** Gives each class its missing subjects consecutive school days from the start date. */
function fillSchedule(st: Store, exam: Exam) {
  const def = paperDefaults(exam.type);
  let added = 0;
  for (const grade of exam.grades) {
    const have = papersOf(st, exam.id).filter((p) => p.grade === grade);
    const missing = examSubjects(exam.type, grade).filter(
      (s) => !have.some((p) => p.subject === s),
    );
    let day = exam.startDate;
    for (const subject of missing) {
      let d = nextSchoolDay(day);
      const draft = {
        grade,
        subject,
        date: d,
        start: def.start,
        durationMin: def.durationMin,
        totalMarks: def.totalMarks,
        passMarks: def.passMarks,
      };
      // Move on a day until the class has nothing else at that time.
      for (let guard = 0; guard < 60; guard++) {
        try {
          checkClash(st, { ...draft, date: d });
          break;
        } catch {
          d = nextSchoolDay(d, true);
        }
      }
      st.papers.push({
        ...draft,
        date: d,
        id: `p-${st.nextPaper++}`,
        examId: exam.id,
      });
      added++;
      day = nextSchoolDay(d, true);
    }
  }
  const last = papersOf(st, exam.id).reduce(
    (m, p) => (p.date > m ? p.date : m),
    exam.endDate,
  );
  if (last > exam.endDate) exam.endDate = last;
  return added;
}

export function createExam(actor: Actor, input: ExamInput): Exam {
  need(actor, "exams.create");
  const st = store();
  const name = checkExamInput(st, input);
  const exam: Exam = {
    id: `e-${st.nextExam++}`,
    name,
    type: input.type,
    term: input.term,
    grades: [...input.grades].sort((a, b) => a - b),
    startDate: input.startDate,
    endDate: input.endDate,
    status: "draft",
    publishedOn: null,
  };
  st.exams.push(exam);
  if (input.autoFill) fillSchedule(st, exam);
  touch(st);
  return exam;
}

export function updateExam(actor: Actor, id: string, input: ExamInput): Exam {
  need(actor, "exams.update");
  const st = store();
  const exam = getExam(st, id);
  if (exam.status === "published") throw new ExamsError("EXAMS_LOCKED");
  const name = checkExamInput(st, input, id);
  const grades = [...input.grades].sort((a, b) => a - b);
  const removed = exam.grades.filter((g) => !grades.includes(g));
  for (const p of papersOf(st, id).filter((x) => removed.includes(x.grade))) {
    if ([...st.entries.keys()].some((k) => k.startsWith(`${p.id}|`)))
      throw new ExamsError("EXAMS_HAS_MARKS", "", { field: "grades" });
  }
  st.papers = st.papers.filter(
    (p) => !(p.examId === id && removed.includes(p.grade)),
  );
  Object.assign(exam, {
    name,
    type: input.type,
    term: input.term,
    grades,
    startDate: input.startDate,
    endDate: input.endDate,
  });
  if (input.autoFill) fillSchedule(st, exam);
  if (exam.status !== "draft") audit(st, id, actorName(actor), "update", name);
  touch(st);
  return exam;
}

export function deleteExam(actor: Actor, id: string) {
  need(actor, "exams.delete");
  const st = store();
  const exam = getExam(st, id);
  const papers = papersOf(st, id);
  if (
    exam.status !== "draft" ||
    papers.some((p) =>
      [...st.entries.keys()].some((k) => k.startsWith(`${p.id}|`)),
    )
  )
    throw new ExamsError("EXAMS_HAS_MARKS");
  st.exams = st.exams.filter((e) => e.id !== id);
  st.papers = st.papers.filter((p) => p.examId !== id);
  st.tabs.delete(id);
  touch(st);
}

function checkPaper(
  st: Store,
  exam: Exam,
  input: PaperInput,
  paperId?: string,
) {
  if (!exam.grades.includes(input.grade))
    throw new ExamsError("EXAMS_INVALID", "grade", { field: "grade" });
  if (!examSubjects(exam.type, input.grade).includes(input.subject))
    throw new ExamsError("EXAMS_INVALID", "subject", { field: "subject" });
  if (!isSchoolDay(input.date))
    throw new ExamsError("EXAMS_DATE_NOT_SCHOOL_DAY", "", { field: "date" });
  if (input.date < exam.startDate || input.date > exam.endDate)
    throw new ExamsError("EXAMS_DATE_ORDER", "", { field: "date" });
  if (!/^\d{2}:\d{2}$/.test(input.start))
    throw new ExamsError("EXAMS_INVALID", "start", { field: "start" });
  if (
    !Number.isInteger(input.durationMin) ||
    input.durationMin < 10 ||
    input.durationMin > 360
  )
    throw new ExamsError("EXAMS_INVALID", "duration", { field: "durationMin" });
  if (
    !Number.isInteger(input.totalMarks) ||
    input.totalMarks < 1 ||
    input.totalMarks > 200
  )
    throw new ExamsError("EXAMS_INVALID", "total", { field: "totalMarks" });
  if (
    !Number.isInteger(input.passMarks) ||
    input.passMarks < 0 ||
    input.passMarks > input.totalMarks
  )
    throw new ExamsError("EXAMS_INVALID", "pass", { field: "passMarks" });
  if (
    papersOf(st, exam.id).some(
      (p) =>
        p.id !== paperId &&
        p.grade === input.grade &&
        p.subject === input.subject,
    )
  )
    throw new ExamsError("EXAMS_INVALID", "duplicate", { field: "subject" });
  checkClash(st, input, paperId);
}

export function addPaper(
  actor: Actor,
  examId: string,
  input: PaperInput,
): Paper {
  need(actor, "exams.schedule");
  const st = store();
  const exam = getExam(st, examId);
  if (exam.status !== "draft") throw new ExamsError("EXAMS_LOCKED");
  checkPaper(st, exam, input);
  const paper: Paper = { ...input, id: `p-${st.nextPaper++}`, examId };
  st.papers.push(paper);
  if (paper.date > exam.endDate) exam.endDate = paper.date;
  touch(st);
  return paper;
}

export function updatePaper(
  actor: Actor,
  examId: string,
  paperId: string,
  input: PaperInput,
): Paper {
  need(actor, "exams.schedule");
  const st = store();
  const exam = getExam(st, examId);
  if (exam.status !== "draft") throw new ExamsError("EXAMS_LOCKED");
  const paper = papersOf(st, examId).find((p) => p.id === paperId);
  if (!paper) throw new ExamsError("EXAMS_NOT_FOUND");
  if ([...st.entries.keys()].some((k) => k.startsWith(`${paperId}|`)))
    throw new ExamsError("EXAMS_HAS_MARKS");
  checkPaper(st, exam, input, paperId);
  Object.assign(paper, input);
  touch(st);
  return paper;
}

export function removePaper(actor: Actor, examId: string, paperId: string) {
  need(actor, "exams.schedule");
  const st = store();
  const exam = getExam(st, examId);
  if (exam.status !== "draft") throw new ExamsError("EXAMS_LOCKED");
  if ([...st.entries.keys()].some((k) => k.startsWith(`${paperId}|`)))
    throw new ExamsError("EXAMS_HAS_MARKS");
  st.papers = st.papers.filter((p) => p.id !== paperId);
  touch(st);
}

/** Fills in every missing paper. Returns how many were added. */
export function autoFill(actor: Actor, examId: string) {
  need(actor, "exams.schedule");
  const st = store();
  const exam = getExam(st, examId);
  if (exam.status !== "draft") throw new ExamsError("EXAMS_LOCKED");
  const added = fillSchedule(st, exam);
  touch(st);
  return added;
}

export function saveMarks(actor: Actor, input: SaveMarksInput) {
  need(actor, "exams.enter_marks", "exams.correct_marks");
  const st = store();
  const exam = getExam(st, input.examId);
  const pair = pairsOf(st, exam).find(
    (p) => p.sectionId === input.sectionId && p.paper.subject === input.subject,
  );
  if (!pair) throw new ExamsError("EXAMS_NOT_FOUND");
  const elevated = actor.can("exams.correct_marks");
  if (!elevated) {
    if (pair.teacherId !== actor.staffId)
      throw new ExamsError("EXAMS_NOT_YOURS");
    if (exam.status !== "draft") throw new ExamsError("EXAMS_LOCKED");
  }
  const reason = input.reason?.trim() ?? "";
  const correcting = exam.status !== "draft";
  if (correcting && reason.length < REASON_MIN)
    throw new ExamsError("EXAMS_REASON_REQUIRED", "", { field: "reason" });

  const tab = tabOf(st, exam);
  const roll = tab.roll.filter((p) => p.sectionId === input.sectionId);
  const ids = new Set(roll.map((p) => p.id));
  const stamp = `${now().date}T${now().time}:00+05:00`;
  const by = elevated ? actor.role : actor.staffId;
  for (const e of input.entries) {
    if (!ids.has(e.pupilId))
      throw new ExamsError("EXAMS_NOT_FOUND", e.pupilId, { field: e.pupilId });
    if (e.marks !== null && !isMark(e.marks, pair.paper.totalMarks))
      throw new ExamsError("EXAMS_MARKS_RANGE", e.pupilId, {
        field: e.pupilId,
      });
  }
  if (input.complete) {
    const filled = new Set(input.entries.map((e) => e.pupilId));
    const missing = roll.filter(
      (p) =>
        !filled.has(p.id) &&
        !tab.rows.get(p.id)!.cells.find((c) => c.paperId === pair.paper.id)
          ?.entered,
    ).length;
    if (missing > 0)
      throw new ExamsError("EXAMS_INCOMPLETE", "", { count: missing });
  }
  let changed = 0;
  for (const e of input.entries) {
    const key = `${pair.paper.id}|${e.pupilId}`;
    const before = tab.rows
      .get(e.pupilId)!
      .cells.find((c) => c.paperId === pair.paper.id)!;
    if (before.entered && before.marks === e.marks) continue;
    st.entries.set(key, { marks: e.marks, by, at: stamp });
    changed++;
  }
  if (input.complete)
    st.completed.add(pairKey(exam.id, input.sectionId, input.subject));
  if (correcting && changed > 0)
    audit(
      st,
      exam.id,
      actorName(actor),
      "correct",
      `${changed} · ${pair.section.label} ${input.subject}`,
      reason,
    );
  touch(st);
  // The exam becomes Ready to publish when the last subject-section is complete.
  if (exam.status === "draft") {
    const p = progressOf(st, exam);
    if (p.total > 0 && p.done === p.total) {
      exam.status = "ready";
      audit(st, exam.id, actorName(actor), "ready", exam.name);
      touch(st);
    }
  }
  return { changed, status: exam.status };
}

export function saveRemark(
  actor: Actor,
  examId: string,
  pupilId: string,
  text: string,
) {
  need(actor, "exams.edit_remarks");
  const st = store();
  const exam = getExam(st, examId);
  const r = tabOf(st, exam).rows.get(pupilId);
  if (!r) throw new ExamsError("EXAMS_NOT_FOUND");
  const section = peekSections().find((s) => s.id === r.pupil.sectionId);
  const elevated = actor.role === "owner" || actor.role === "principal";
  if (!elevated && section?.teacherId !== actor.staffId)
    throw new ExamsError("EXAMS_NOT_YOURS");
  const t = text.trim();
  if (t.length > 300)
    throw new ExamsError("EXAMS_INVALID", "remark", { field: "remark" });
  if (t) st.remarks.set(`${examId}|${pupilId}`, t);
  else st.remarks.delete(`${examId}|${pupilId}`);
  if (exam.status !== "draft")
    audit(st, examId, actorName(actor), "remark", r.pupil.name);
  touch(st);
}

export function publish(actor: Actor, id: string) {
  need(actor, "exams.publish");
  const st = store();
  const exam = getExam(st, id);
  if (exam.status === "published") throw new ExamsError("EXAMS_BAD_STATE");
  const check = publishCheck(actor, id);
  if (!check.ok || exam.status !== "ready")
    throw new ExamsError("EXAMS_INCOMPLETE", "", {
      count: check.marks.missing,
    });
  exam.status = "published";
  exam.publishedOn = now().date;
  audit(st, id, actorName(actor), "publish", exam.name);
  touch(st);
  return exam;
}

export function unpublish(actor: Actor, id: string, reason: string) {
  need(actor, "exams.unpublish");
  const st = store();
  const exam = getExam(st, id);
  if (exam.status !== "published") throw new ExamsError("EXAMS_BAD_STATE");
  const r = reason.trim();
  if (r.length < REASON_MIN)
    throw new ExamsError("EXAMS_REASON_REQUIRED", "", { field: "reason" });
  exam.status = "ready";
  exam.publishedOn = null;
  audit(st, id, actorName(actor), "unpublish", exam.name, r);
  touch(st);
  return exam;
}
