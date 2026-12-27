// The timetable for the owner to oversee. Built on the Classes mock (sections,
// rooms, subjects with a teacher) and the dashboard's staff and clock, so every
// figure agrees across pages. The API replaces this file; see docs/mock-contract-timetable.md.
import {
  peekSchool,
  peekSections,
  peekSubjects,
  peekTeachers,
} from "./classes.ts";
import type { SectionView, Wing } from "./classes-shared.ts";
import { dayOf, now } from "./clock.ts";
import {
  DAILY_MAX,
  DAYS,
  MIN_PERIOD_MINUTES,
  WEEKLY_MAX,
  WEEKLY_MIN,
  toMinutes,
  type BellPeriod,
  type Board,
  type BoardColumn,
  type BoardRow,
  type Cell,
  type CellState,
  type Day,
  type IssueKind,
  type MutationResult,
  type SlotTarget,
} from "./timetable-shared.ts";

export * from "./timetable-shared.ts";

// ---------------------------------------------------------------------------
// Bell schedule and what each subject needs
// ---------------------------------------------------------------------------

const BELL: BellPeriod[] = [
  { number: 1, start: "08:00", end: "08:40", type: "lesson" },
  { number: 2, start: "08:40", end: "09:20", type: "lesson" },
  { number: 3, start: "09:20", end: "10:00", type: "lesson" },
  { number: null, start: "10:00", end: "10:20", type: "break" },
  { number: 4, start: "10:20", end: "11:00", type: "lesson" },
  { number: 5, start: "11:00", end: "11:40", type: "lesson" },
  { number: 6, start: "11:40", end: "12:20", type: "lesson" },
  { number: null, start: "12:20", end: "12:40", type: "break" },
  { number: 7, start: "12:40", end: "13:20", type: "lesson" },
  { number: 8, start: "13:20", end: "14:00", type: "lesson" },
];
/** Friday and Saturday run fewer periods; every day shares the same numbers and times. */
const PERIODS_PER_DAY: Record<Day, number> = {
  mon: 8,
  tue: 8,
  wed: 8,
  thu: 8,
  fri: 6,
  sat: 6,
};

/** Periods a week for each subject; each wing's list adds up to the 44 periods of a week. */
const REQUIRED: Record<Wing, Record<string, number>> = {
  primary: {
    Urdu: 8,
    English: 8,
    Mathematics: 8,
    "General Science": 6,
    Islamiat: 6,
    "Social Studies": 8,
  },
  middle: {
    Urdu: 6,
    English: 6,
    Mathematics: 6,
    Science: 6,
    Islamiat: 4,
    "Social Studies": 6,
    "Computer Science": 6,
    Drawing: 4,
  },
  secondary: {
    Urdu: 5,
    English: 6,
    Mathematics: 7,
    Physics: 6,
    Chemistry: 5,
    Biology: 5,
    Islamiat: 4,
    "Pakistan Studies": 6,
  },
};
export const requiredFor = (wing: Wing, subject: string) =>
  REQUIRED[wing][subject] ?? 0;

/** An away teacher never teaches at the same time as the one who covers them. */
const COVER_PAIRS: Record<string, string> = {
  "t-11": "t-19",
  "t-19": "t-11",
  "t-30": "t-08",
  "t-08": "t-30",
  "t-04": "t-21",
  "t-21": "t-04",
  "t-17": "t-22",
  "t-22": "t-17",
};
/** Who covers whom on any day; the other away teachers have no cover. */
const COVER_PLAN: Record<string, string> = {
  "t-11": "t-19",
  "t-30": "t-08",
  "t-04": "t-21",
  "t-17": "t-22",
};

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

type Slot = {
  sectionId: string;
  day: Day;
  period: number;
  subject: string;
  teacherId: string | null;
};
type Substitution = {
  date: string;
  sectionId: string;
  day: Day;
  period: number;
  substituteId: string;
};
type State = {
  /** Bumped when this shape changes, so a dev server drops a stale copy. */
  version: 2;
  bell: BellPeriod[];
  perDay: Record<Day, number>;
  slots: Map<string, Slot>;
  subs: Substitution[];
  seeded: Set<string>;
  /** Slots changed on purpose so every state shows; the tests skip them. */
  deliberate: Set<string>;
  updatedAt: string;
};

const slotKey = (sectionId: string, day: Day, period: number) =>
  `${sectionId}|${day}|${period}`;
const posKey = (day: Day, period: number) => `${day}|${period}`;

/** Small seeded random numbers, so the same timetable comes out on every server. */
function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const lessons = (perDay: Record<Day, number>) =>
  DAYS.flatMap((day) =>
    Array.from({ length: perDay[day] }, (_, i) => ({ day, period: i + 1 })),
  );

/**
 * A conflict-free timetable by edge colouring. Every (section, teacher) lesson is an
 * edge; a colour is a time slot, and no section or teacher can have two lessons
 * in the same colour. A teacher and the one covering them share one node, so
 * they are never teaching at the same time.
 */
function generate(sections: SectionView[]): Slot[] {
  const positions = lessons(PERIODS_PER_DAY);
  const colours = positions.length;
  const group = (teacher: string) => {
    const partner = COVER_PAIRS[teacher];
    return partner && partner < teacher ? partner : teacher;
  };
  type Edge = {
    u: string;
    v: string;
    sectionId: string;
    subject: string;
    teacherId: string;
    colour: number;
  };
  const edges: Edge[] = [];
  for (const sec of sections) {
    for (const sub of peekSubjects(sec)) {
      for (let n = 0; n < requiredFor(sec.wing, sub.name); n++) {
        edges.push({
          u: `s:${sec.id}`,
          v: `t:${group(sub.teacherId)}`,
          sectionId: sec.id,
          subject: sub.name,
          teacherId: sub.teacherId,
          colour: -1,
        });
      }
    }
  }
  const at = new Map<string, number[]>();
  const slotsOf = (node: string) =>
    at.get(node) ??
    at
      .set(
        node,
        Array.from({ length: colours }, () => -1),
      )
      .get(node)!;
  const other = (e: Edge, node: string) => (e.u === node ? e.v : e.u);
  const assign = (i: number, colour: number) => {
    edges[i]!.colour = colour;
    slotsOf(edges[i]!.u)[colour] = i;
    slotsOf(edges[i]!.v)[colour] = i;
  };
  edges.forEach((e, i) => {
    const freeAt = (node: string) => slotsOf(node).indexOf(-1);
    const a = freeAt(e.u);
    const b = freeAt(e.v);
    if (a < 0 || b < 0)
      throw new Error(
        "A teacher or section has more lessons than the week has slots",
      );
    if (slotsOf(e.v)[a] !== -1) {
      // Swap colours a and b along the alternating path from v, which never reaches u.
      const path: number[] = [];
      let node = e.v;
      let colour = a;
      while (slotsOf(node)[colour] !== -1) {
        const f = slotsOf(node)[colour]!;
        path.push(f);
        node = other(edges[f]!, node);
        colour = colour === a ? b : a;
      }
      const was = path.map((f) => edges[f]!.colour);
      for (const f of path) {
        slotsOf(edges[f]!.u)[edges[f]!.colour] = -1;
        slotsOf(edges[f]!.v)[edges[f]!.colour] = -1;
      }
      path.forEach((f, k) => assign(f, was[k] === a ? b : a));
    }
    assign(i, a);
  });

  // Choose the way colours map to days and periods that spreads each subject best.
  const penalty = (position: number[]) => {
    let bad = 0;
    const perDay = new Map<string, number>();
    const where = new Map<string, number[]>();
    for (const e of edges) {
      const pos = positions[position[e.colour]!]!;
      const k = `${e.sectionId}|${e.subject}|${pos.day}`;
      perDay.set(k, (perDay.get(k) ?? 0) + 1);
      where.set(`${e.sectionId}|${pos.day}`, [
        ...(where.get(`${e.sectionId}|${pos.day}`) ?? []),
        pos.period * 1000 + edges.indexOf(e),
      ]);
    }
    for (const n of perDay.values()) if (n > 2) bad += n - 2;
    return bad;
  };
  const rand = random(20261212);
  let best: number[] | null = null;
  let bestScore = Infinity;
  for (let n = 0; n < 200 && bestScore > 0; n++) {
    const position = Array.from({ length: colours }, (_, i) => i);
    for (let i = colours - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [position[i], position[j]] = [position[j]!, position[i]!];
    }
    const score = penalty(position);
    if (score < bestScore) {
      best = position;
      bestScore = score;
    }
  }
  return edges.map((e) => {
    const pos = positions[best![e.colour]!]!;
    return {
      sectionId: e.sectionId,
      day: pos.day,
      period: pos.period,
      subject: e.subject,
      teacherId: e.teacherId,
    };
  });
}

const loadOf = (slots: Iterable<Slot>) => {
  const load = new Map<string, number>();
  for (const s of slots) {
    if (s.teacherId) load.set(s.teacherId, (load.get(s.teacherId) ?? 0) + 1);
  }
  return load;
};

/** The generated timetable, then a few issues on purpose so every state is visible. */
function seed(): State {
  const sections = peekSections().filter((s) => /^c-/.test(s.id));
  const slots = new Map(
    generate(sections).map((s) => [slotKey(s.sectionId, s.day, s.period), s]),
  );
  const deliberate = new Set<string>();
  const mark = (s: Slot) =>
    deliberate.add(slotKey(s.sectionId, s.day, s.period));
  const finish = (): State => ({
    version: 2,
    bell: BELL.map((b) => ({ ...b })),
    perDay: { ...PERIODS_PER_DAY },
    slots,
    subs: [],
    seeded: new Set(),
    deliberate,
    updatedAt: `${now().date}T${now().time}`,
  });
  // A school with no teachers has nothing to put on a timetable yet.
  if (slots.size === 0) return finish();
  const at = (sectionIndex: number, day: Day, period: number) =>
    slots.get(slotKey(sections[sectionIndex]!.id, day, period))!;
  const busyAt = (teacher: string, day: Day, period: number) =>
    [...slots.values()].some(
      (s) => s.teacherId === teacher && s.day === day && s.period === period,
    );

  // One subject a period short in one section (another gets the extra period).
  const short = sections.find((s) => s.name === "B" && s.wing === "middle")!;
  const subjects = peekSubjects(short);
  const from = subjects.find((s) => s.name === "Drawing")!;
  const to = subjects.find((s) => s.name === "Computer Science")!;
  for (const s of slots.values()) {
    if (s.sectionId !== short.id || s.subject !== from.name) continue;
    if (busyAt(to.teacherId, s.day, s.period)) continue;
    Object.assign(s, { subject: to.name, teacherId: to.teacherId });
    mark(s);
    break;
  }

  // Two teachers over the weekly limit, taking periods from the lightest-loaded
  // teachers (who end up under the minimum).
  const load = loadOf(slots.values());
  const teachers = peekTeachers()
    .map((t) => t.id)
    .filter((id) => !(id in COVER_PAIRS));
  const byLoad = (a: string, b: string) =>
    (load.get(b) ?? 0) - (load.get(a) ?? 0);
  const heavy = [...teachers].sort(byLoad).slice(0, 2);
  const light = [...teachers].sort((a, b) => byLoad(b, a)).slice(0, 4);
  for (const t of heavy) {
    for (const s of slots.values()) {
      if ((loadOf(slots.values()).get(t) ?? 0) >= WEEKLY_MAX + 2) break;
      if (!s.teacherId || !light.includes(s.teacherId)) continue;
      if (deliberate.has(slotKey(s.sectionId, s.day, s.period))) continue;
      if (busyAt(t, s.day, s.period)) continue;
      s.teacherId = t;
      mark(s);
    }
  }

  // Three slots with no teacher, and one teacher booked in two sections at once.
  for (const [i, day, period] of [
    [3, "wed", 4],
    [11, "thu", 2],
    [15, "tue", 6],
  ] as const) {
    const s = at(i, day, period);
    s.teacherId = null;
    mark(s);
  }
  const first = at(1, "mon", 3);
  const second = at(8, "mon", 3);
  if (first.teacherId) {
    second.teacherId = first.teacherId;
    mark(second);
  }

  return finish();
}

const g = globalThis as unknown as { __hazriTimetable?: State };
const state = () =>
  (g.__hazriTimetable =
    g.__hazriTimetable?.version === 2 ? g.__hazriTimetable : seed());

/** Cover arranged in advance for leave and already agreed for absences, once per day. */
function ensureSeeded(date: string) {
  const st = state();
  if (st.seeded.has(date)) return;
  st.seeded.add(date);
  const day = dayOf(date);
  if (!day) return;
  for (const s of st.slots.values()) {
    const cover = s.teacherId ? COVER_PLAN[s.teacherId] : undefined;
    if (s.day === day && cover && isAway(s.teacherId!)) {
      st.subs.push({
        date,
        sectionId: s.sectionId,
        day,
        period: s.period,
        substituteId: cover,
      });
    }
  }
}

/** Slots that were changed on purpose, for the tests. */
export const deliberateSlots = () => state().deliberate;
/** Every slot, for the tests. */
export const allSlots = () => [...state().slots.values()];

// ---------------------------------------------------------------------------
// People, names and cell state
// ---------------------------------------------------------------------------

const awayStatus = (id: string) =>
  peekSchool().staff.find((m) => m.id === id)?.status ?? "present";
const isAway = (id: string) => awayStatus(id) !== "present";
const nameOf = (id: string | null) =>
  peekTeachers().find((t) => t.id === id)?.name ?? "";
const shortName = (id: string | null) => {
  const parts = nameOf(id).split(" ");
  return parts.length > 1
    ? `${parts[0]![0]}. ${parts.slice(1).join(" ")}`
    : (parts[0] ?? "");
};
const SHORT_SUBJECT: Record<string, string> = {
  Mathematics: "Math",
  "General Science": "G.Sci",
  "Social Studies": "Soc",
  Science: "Sci",
  "Computer Science": "Comp",
  Drawing: "Draw",
  Physics: "Phy",
  Chemistry: "Chem",
  Biology: "Bio",
  "Pakistan Studies": "PakSt",
  Islamiat: "Isl",
  English: "Eng",
};
const shortSubject = (s: string) => SHORT_SUBJECT[s] ?? s;

const liveSlots = (st: State, sections: SectionView[]) => {
  const ids = new Set(sections.map((s) => s.id));
  return [...st.slots.values()].filter(
    (s) => ids.has(s.sectionId) && s.period <= st.perDay[s.day],
  );
};

const subOf = (st: State, date: string, s: Slot) =>
  st.subs.find(
    (x) =>
      x.date === date &&
      x.sectionId === s.sectionId &&
      x.day === s.day &&
      x.period === s.period,
  );

/** Teachers booked in more than one section in the same slot. */
function clashes(st: State, sections: SectionView[]) {
  const seen = new Map<string, Slot[]>();
  for (const s of liveSlots(st, sections)) {
    if (!s.teacherId) continue;
    const k = `${s.teacherId}|${posKey(s.day, s.period)}`;
    seen.set(k, [...(seen.get(k) ?? []), s]);
  }
  return [...seen.values()].filter((list) => list.length > 1);
}

const clashKeys = (st: State, sections: SectionView[]) =>
  new Set(
    clashes(st, sections).flatMap((l) =>
      l.map((s) => `${s.teacherId}|${posKey(s.day, s.period)}`),
    ),
  );

function cellOf(
  st: State,
  sections: SectionView[],
  clash: Set<string>,
  slot: Slot,
  date: string | null,
  as: "section" | "teacher",
): Cell {
  const sec = sections.find((s) => s.id === slot.sectionId)!;
  const key = slotKey(slot.sectionId, slot.day, slot.period);
  const sub = date ? subOf(st, date, slot) : undefined;
  const away = Boolean(date && slot.teacherId && isAway(slot.teacherId));
  let state: CellState = "normal";
  const issues: IssueKind[] = [];
  if (!slot.teacherId) {
    state = "unassigned";
    issues.push("unassigned");
  } else if (clash.has(`${slot.teacherId}|${posKey(slot.day, slot.period)}`)) {
    state = "clash";
    issues.push("clash");
  } else if (away && !sub) state = "awayUncovered";
  else if (away && sub) state = "substitute";
  const who =
    state === "substitute"
      ? `Sub: ${shortName(sub!.substituteId)}`
      : shortName(slot.teacherId);
  const line2 =
    as === "teacher" ? sec.label : state === "unassigned" ? "" : who;
  const stateText: Record<CellState, string> = {
    normal: "",
    substitute: `covered by ${nameOf(sub?.substituteId ?? null)}`,
    awayUncovered: "teacher away, not covered",
    clash: "teacher booked twice",
    unassigned: "no teacher",
    free: "free",
    empty: "no class",
  };
  return {
    key,
    state,
    sectionId: slot.sectionId,
    sectionLabel: sec.label,
    day: slot.day,
    period: slot.period,
    subject: slot.subject,
    teacherId: slot.teacherId,
    line1: shortSubject(slot.subject),
    line2,
    label: [
      slot.subject,
      sec.label,
      nameOf(slot.teacherId) || null,
      stateText[state] || null,
    ]
      .filter(Boolean)
      .join(", "),
    issues,
  };
}

function emptyCell(
  sectionId: string | null,
  day: Day,
  period: number,
  state: "empty" | "free",
  sectionLabel: string | null = null,
): Cell {
  return {
    key: `${sectionId ?? "-"}|${day}|${period}|${state}`,
    state,
    sectionId,
    sectionLabel,
    day,
    period,
    subject: null,
    teacherId: null,
    line1: state === "free" ? "Free" : "",
    line2: "",
    label: state === "free" ? "Free period" : "No class",
    issues: [],
  };
}

// ---------------------------------------------------------------------------
// Derived figures
// ---------------------------------------------------------------------------

/** Periods a week for each teacher. */
const weeklyLoad = (st: State, sections: SectionView[]) =>
  loadOf(liveSlots(st, sections));

/** Lessons a teacher has on a day, covering included. */
function dayLoad(
  st: State,
  sections: SectionView[],
  teacherId: string,
  day: Day,
  date: string,
) {
  const own = isAway(teacherId)
    ? 0
    : liveSlots(st, sections).filter(
        (s) => s.teacherId === teacherId && s.day === day,
      ).length;
  return (
    own +
    st.subs.filter((x) => x.date === date && x.substituteId === teacherId)
      .length
  );
}

function health(st: State, sections: SectionView[]) {
  const live = liveSlots(st, sections);
  const load = weeklyLoad(st, sections);
  const teachers = sections.length ? peekTeachers() : [];
  const subjects = sections.flatMap((sec) => {
    const mine = live.filter((s) => s.sectionId === sec.id);
    if (mine.length === 0) return [];
    return peekSubjects(sec).flatMap((sub) => {
      const scheduled = mine.filter((s) => s.subject === sub.name).length;
      const required = requiredFor(sec.wing, sub.name);
      return scheduled === required
        ? []
        : [
            {
              sectionId: sec.id,
              label: sec.label,
              subject: sub.name,
              scheduled,
              required,
            },
          ];
    });
  });
  const person = (t: { id: string; name: string }) => ({
    teacherId: t.id,
    name: t.name,
    periods: load.get(t.id) ?? 0,
  });
  return {
    unassigned: live
      .filter((s) => !s.teacherId)
      .map((s) => ({
        sectionId: s.sectionId,
        label: sections.find((x) => x.id === s.sectionId)!.label,
        day: s.day,
        period: s.period,
      })),
    clashes: clashes(st, sections).map((list) => ({
      teacherId: list[0]!.teacherId!,
      name: nameOf(list[0]!.teacherId),
      day: list[0]!.day,
      period: list[0]!.period,
      sectionId: list[0]!.sectionId,
      sections: list.map(
        (s) => sections.find((x) => x.id === s.sectionId)!.label,
      ),
    })),
    over: teachers
      .filter((t) => (load.get(t.id) ?? 0) > WEEKLY_MAX)
      .map(person),
    under: teachers
      .filter((t) => (load.get(t.id) ?? 0) < WEEKLY_MIN)
      .map(person),
    subjects,
  };
}

export type Coverage = {
  sectionId: string;
  label: string;
  day: Day;
  period: number;
  start: string;
  end: string;
  subject: string;
  teacherId: string;
  teacherName: string;
  reason: "absent" | "leave";
  substituteId: string | null;
  substituteName: string | null;
  timing: "past" | "now" | "upcoming";
};

function coverageToday(st: State, sections: SectionView[]): Coverage[] {
  const clock = now();
  ensureSeeded(clock.date);
  if (!clock.day) return [];
  const rows = liveSlots(st, sections)
    .filter((s) => s.day === clock.day && s.teacherId && isAway(s.teacherId))
    .map((s): Coverage => {
      const bell = st.bell.find((b) => b.number === s.period)!;
      const sub = subOf(st, clock.date, s);
      const timing =
        clock.minutes >= toMinutes(bell.end)
          ? "past"
          : clock.minutes >= toMinutes(bell.start)
            ? "now"
            : "upcoming";
      return {
        sectionId: s.sectionId,
        label: sections.find((x) => x.id === s.sectionId)!.label,
        day: s.day,
        period: s.period,
        start: bell.start,
        end: bell.end,
        subject: s.subject,
        teacherId: s.teacherId!,
        teacherName: nameOf(s.teacherId),
        reason: awayStatus(s.teacherId!) === "leave" ? "leave" : "absent",
        substituteId: sub?.substituteId ?? null,
        substituteName: sub ? nameOf(sub.substituteId) : null,
        timing,
      };
    });
  const rank = (r: Coverage) =>
    !r.substituteId ? 0 : r.timing === "past" ? 2 : 1;
  return rows.sort(
    (a, b) =>
      rank(a) - rank(b) ||
      a.period - b.period ||
      a.label.localeCompare(b.label),
  );
}

/** The dashboard's view of cover: who covers an away teacher today, and whether every period is covered. */
export function coverFor(teacherId: string) {
  const st = state();
  const clock = now();
  ensureSeeded(clock.date);
  const mine = liveSlots(st, peekSections()).filter(
    (s) => s.day === clock.day && s.teacherId === teacherId,
  );
  if (!clock.day || mine.length === 0) return { by: null, complete: true };
  const subs = mine.map((s) => subOf(st, clock.date, s));
  return {
    by: subs.find(Boolean)?.substituteId ?? null,
    complete: subs.every(Boolean),
  };
}

/** A teacher's periods on a date's weekday, and how many have no substitute that date. Used by staff leave and attendance. */
export function periodsOn(teacherId: string, date: string) {
  const st = state();
  const day = dayOf(date);
  if (!day) return { total: 0, uncovered: 0 };
  const clock = now();
  if (date === clock.date) ensureSeeded(date);
  const mine = liveSlots(st, peekSections()).filter(
    (s) => s.day === day && s.teacherId === teacherId,
  );
  return {
    total: mine.length,
    uncovered: mine.filter((s) => !subOf(st, date, s)).length,
  };
}

/** Everything the staff profile and the end-of-employment impact need about one teacher's timetable. */
export function teachingOf(teacherId: string) {
  const st = state();
  const sections = peekSections();
  const mine = liveSlots(st, sections).filter((s) => s.teacherId === teacherId);
  const lessons = new Map<
    string,
    { sectionId: string; label: string; subject: string; periods: number }
  >();
  for (const s of mine) {
    const key = `${s.sectionId}|${s.subject}`;
    const row = lessons.get(key) ?? {
      sectionId: s.sectionId,
      label: sections.find((x) => x.id === s.sectionId)!.label,
      subject: s.subject,
      periods: 0,
    };
    row.periods++;
    lessons.set(key, row);
  }
  return {
    weeklyPeriods: mine.length,
    byDay: DAYS.map((day) => ({
      day,
      periods: mine.filter((s) => s.day === day).length,
    })),
    lessons: [...lessons.values()].sort(
      (a, b) =>
        a.label.localeCompare(b.label) || a.subject.localeCompare(b.subject),
    ),
    classTeacherOf: sections
      .filter((x) => x.teacherId === teacherId)
      .map((x) => ({ id: x.id, label: x.label })),
  };
}

// ---------------------------------------------------------------------------
// Async client (the mock adapter)
// ---------------------------------------------------------------------------

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const delay = () => sleep(process.env.NODE_ENV === "development" ? 300 : 0);

/** Latency in development only; MOCK_SCENARIO=loading|error|empty for checking states. */
async function load<T>(
  pick: (st: State, sections: SectionView[]) => T,
): Promise<T> {
  const dev = process.env.NODE_ENV === "development";
  const scenario = dev ? process.env.MOCK_SCENARIO : undefined;
  if (dev) await sleep(scenario === "loading" ? 30_000 : 300);
  if (scenario === "error") throw new Error("Simulated error");
  const sections = scenario === "empty" ? [] : peekSections();
  return pick(state(), sections);
}

export const getBellSchedule = () =>
  load((st) => ({
    periods: st.bell,
    perDay: st.perDay,
    updatedAt: st.updatedAt,
  }));

export const getTodaySummary = () =>
  load((st, sections) => {
    const clock = now();
    ensureSeeded(clock.date);
    const lessonsToday = clock.day ? st.perDay[clock.day] : 0;
    const bell = st.bell;
    const lastEnd = lessonsToday
      ? toMinutes(bell.find((b) => b.number === lessonsToday)!.end)
      : 0;
    const current = bell.find(
      (b) =>
        clock.minutes >= toMinutes(b.start) && clock.minutes < toMinutes(b.end),
    );
    const nextLesson = bell.find(
      (b) =>
        b.type === "lesson" &&
        b.number! <= lessonsToday &&
        toMinutes(b.start) > clock.minutes,
    );
    let phase: "nonSchoolDay" | "before" | "lesson" | "break" | "ended" =
      "ended";
    if (!clock.day) phase = "nonSchoolDay";
    else if (clock.minutes < toMinutes(bell[0]!.start)) phase = "before";
    else if (clock.minutes >= lastEnd) phase = "ended";
    else phase = current?.type === "break" ? "break" : "lesson";
    const active = phase === "lesson" ? current! : null;
    const away = sections.length
      ? peekSchool().staff.filter(
          (m) => m.role === "teacher" && m.status !== "present",
        )
      : [];
    const live = liveSlots(st, sections);
    const busyNow = new Set<string>();
    if (active && clock.day) {
      for (const s of live) {
        if (s.day === clock.day && s.period === active.number && s.teacherId) {
          busyNow.add(s.teacherId);
        }
      }
      for (const x of st.subs) {
        if (x.date === clock.date && x.period === active.number) {
          busyNow.add(x.substituteId);
        }
      }
    }
    return {
      phase,
      time: clock.time,
      day: clock.day,
      current: active
        ? { number: active.number!, start: active.start, end: active.end }
        : null,
      next: nextLesson
        ? {
            number: nextLesson.number!,
            start: nextLesson.start,
            end: nextLesson.end,
          }
        : null,
      sectionsInSession: active
        ? live.filter((s) => s.day === clock.day && s.period === active.number)
            .length
        : 0,
      absent: away.filter((m) => m.status === "absent").length,
      leave: away.filter((m) => m.status === "leave").length,
      uncovered: coverageToday(st, sections).filter((c) => !c.substituteId)
        .length,
      freeTeachers: sections.length
        ? peekTeachers().filter((t) => !isAway(t.id) && !busyNow.has(t.id))
            .length
        : 0,
    };
  });

export const getCoverageToday = () =>
  load((st, sections) => coverageToday(st, sections));

export const getHealth = () => load((st, sections) => health(st, sections));

export const getWorkload = (all: boolean) =>
  load((st, sections) => {
    const load = weeklyLoad(st, sections);
    const rows = (sections.length ? peekTeachers() : [])
      .map((t) => {
        const periods = load.get(t.id) ?? 0;
        return {
          teacherId: t.id,
          name: t.name,
          periods,
          status:
            periods > WEEKLY_MAX
              ? ("over" as const)
              : periods < WEEKLY_MIN
                ? ("under" as const)
                : ("ok" as const),
        };
      })
      .sort((a, b) => b.periods - a.periods || a.name.localeCompare(b.name));
    return {
      total: rows.length,
      rows: all ? rows : rows.slice(0, 10),
      min: WEEKLY_MIN,
      max: WEEKLY_MAX,
    };
  });

// Boards ---------------------------------------------------------------------

/** Periods and breaks that run on a day: a short day stops after its last lesson. */
const dayPeriods = (st: State, day: Day) => {
  const last = st.bell.find((b) => b.number === st.perDay[day]);
  const end = last ? toMinutes(last.end) : 0;
  return st.bell.filter((b) => toMinutes(b.start) < end);
};

export const getSections = () =>
  load((_st, sections) =>
    sections.map((s) => ({
      id: s.id,
      label: s.label,
      classId: s.classId,
      className: s.className,
    })),
  );

export const getTeachers = () =>
  load((_st, sections) => (sections.length ? peekTeachers() : []));

export const getTodayBoard = () =>
  load((st, sections): Board | null => {
    const clock = now();
    ensureSeeded(clock.date);
    if (!clock.day || sections.length === 0) return null;
    const day = clock.day;
    const clash = clashKeys(st, sections);
    const periods = dayPeriods(st, day);
    const columns: BoardColumn[] = periods.map((b) => ({
      id: `${b.type}-${b.start}`,
      label: b.number ? String(b.number) : "",
      sub: `${b.start}–${b.end}`,
      kind: b.type,
      current:
        b.type === "lesson" &&
        clock.minutes >= toMinutes(b.start) &&
        clock.minutes < toMinutes(b.end),
    }));
    const rows: BoardRow[] = sections.map((s) => ({
      id: s.id,
      label: s.label,
      group: s.className,
    }));
    const cells = sections.map((sec) =>
      periods.map((b) => {
        if (b.type === "break") return null;
        const slot = st.slots.get(slotKey(sec.id, day, b.number!));
        return slot
          ? cellOf(st, sections, clash, slot, clock.date, "section")
          : emptyCell(sec.id, day, b.number!, "empty", sec.label);
      }),
    );
    return { title: "today", columns, rows, cells };
  });

/** A week grid: periods down the side, Monday to Saturday across. */
function weekBoard(
  st: State,
  pick: (day: Day, period: number) => Cell,
  title: string,
): Board {
  const clock = now();
  const columns: BoardColumn[] = DAYS.map((d) => ({
    id: d,
    label: d,
    sub: "",
    kind: "lesson",
    current: d === clock.day,
  }));
  const rows: BoardRow[] = st.bell.map((b) => ({
    id: `${b.type}-${b.start}`,
    label: b.number ? String(b.number) : "",
    group: `${b.start}–${b.end}`,
  }));
  const cells = st.bell.map((b) =>
    DAYS.map((d) => {
      if (b.type === "break") return null;
      if (b.number! > st.perDay[d])
        return emptyCell(null, d, b.number!, "empty");
      return pick(d, b.number!);
    }),
  );
  return { title, columns, rows, cells };
}

export const getSectionBoard = (sectionId: string) =>
  load((st, sections): Board | null => {
    const sec = sections.find((s) => s.id === sectionId);
    if (!sec) return null;
    const clock = now();
    ensureSeeded(clock.date);
    const clash = clashKeys(st, sections);
    return weekBoard(
      st,
      (day, period) => {
        const slot = st.slots.get(slotKey(sec.id, day, period));
        return slot
          ? cellOf(
              st,
              sections,
              clash,
              slot,
              day === clock.day ? clock.date : null,
              "section",
            )
          : emptyCell(sec.id, day, period, "empty", sec.label);
      },
      sec.label,
    );
  });

export const getTeacherBoard = (teacherId: string) =>
  load((st, sections): Board | null => {
    if (
      sections.length === 0 ||
      !peekTeachers().some((t) => t.id === teacherId)
    ) {
      return null;
    }
    const clock = now();
    ensureSeeded(clock.date);
    const clash = clashKeys(st, sections);
    const live = liveSlots(st, sections);
    return weekBoard(
      st,
      (day, period) => {
        const own = live.find(
          (s) =>
            s.teacherId === teacherId && s.day === day && s.period === period,
        );
        if (own) {
          return cellOf(
            st,
            sections,
            clash,
            own,
            day === clock.day ? clock.date : null,
            "teacher",
          );
        }
        const cover =
          day === clock.day
            ? st.subs.find(
                (x) =>
                  x.date === clock.date &&
                  x.substituteId === teacherId &&
                  x.period === period,
              )
            : undefined;
        if (cover) {
          const slot = st.slots.get(slotKey(cover.sectionId, day, period))!;
          const label = sections.find((x) => x.id === slot.sectionId)!.label;
          return {
            ...cellOf(st, sections, clash, slot, null, "teacher"),
            state: "substitute" as const,
            label: `Cover: ${slot.subject}, ${label}`,
            line2: `Cover ${label}`,
          };
        }
        return emptyCell(null, day, period, "free");
      },
      nameOf(teacherId),
    );
  });

export const getTeacherSummary = (teacherId: string) =>
  load((st, sections) => {
    const live = liveSlots(st, sections).filter(
      (s) => s.teacherId === teacherId,
    );
    const totalSlots = DAYS.reduce((n, d) => n + st.perDay[d], 0);
    const status = awayStatus(teacherId);
    return {
      teacherId,
      name: nameOf(teacherId),
      periods: live.length,
      free: totalSlots - live.length,
      sections: new Set(live.map((s) => s.sectionId)).size,
      classTeacherOf:
        sections.find((s) => s.teacherId === teacherId)?.label ?? null,
      today:
        status === "present"
          ? ("present" as const)
          : (status as "absent" | "leave"),
      min: WEEKLY_MIN,
      max: WEEKLY_MAX,
    };
  });

export const getSectionSummary = (sectionId: string) =>
  load((st, sections) => {
    const sec = sections.find((s) => s.id === sectionId);
    if (!sec) return null;
    const mine = liveSlots(st, sections).filter(
      (s) => s.sectionId === sectionId,
    );
    return {
      sectionId,
      label: sec.label,
      teacherName: sec.teacherName,
      room: sec.room,
      strength: sec.strength,
      hasTimetable: mine.length > 0,
      subjects: peekSubjects(sec).map((sub) => ({
        subject: sub.name,
        teacherName: sub.teacherName,
        scheduled: mine.filter((s) => s.subject === sub.name).length,
        required: requiredFor(sec.wing, sub.name),
      })),
    };
  });

/** What the slot dialog needs: the section's subjects and each teacher's status in this slot. */
export const getSlotOptions = (target: SlotTarget) =>
  load((st, sections) => {
    const sec = sections.find((s) => s.id === target.sectionId);
    if (!sec) return null;
    const live = liveSlots(st, sections);
    const slot =
      st.slots.get(slotKey(target.sectionId, target.day, target.period)) ??
      null;
    return {
      label: sec.label,
      current: slot
        ? { subject: slot.subject, teacherId: slot.teacherId }
        : null,
      subjects: peekSubjects(sec).map((s) => ({
        name: s.name,
        teacherId: s.teacherId,
        teacherName: s.teacherName,
      })),
      teachers: peekTeachers().map((t) => {
        const elsewhere = live.find(
          (s) =>
            s.teacherId === t.id &&
            s.day === target.day &&
            s.period === target.period &&
            s.sectionId !== target.sectionId,
        );
        return {
          id: t.id,
          name: t.name,
          status: elsewhere
            ? ("busy" as const)
            : isAway(t.id)
              ? ("away" as const)
              : ("free" as const),
          busyWith: elsewhere
            ? (sections.find((x) => x.id === elsewhere.sectionId)?.label ??
              null)
            : null,
        };
      }),
    };
  });

export type Suggestion = {
  teacherId: string;
  name: string;
  sameSubject: boolean;
  periodsToday: number;
  weeklyLoad: number;
  wouldExceedDaily: boolean;
};

export const getSubstituteSuggestions = (target: SlotTarget) =>
  load((st, sections) => {
    const clock = now();
    ensureSeeded(clock.date);
    const sec = sections.find((s) => s.id === target.sectionId);
    const slot = st.slots.get(
      slotKey(target.sectionId, target.day, target.period),
    );
    if (!sec || !slot) return null;
    const live = liveSlots(st, sections);
    const load = weeklyLoad(st, sections);
    const teaches = (id: string) =>
      sections.some((s) =>
        peekSubjects(s).some(
          (x) => x.teacherId === id && x.name === slot.subject,
        ),
      );
    const all: Suggestion[] = peekTeachers()
      .filter(
        (t) =>
          !isAway(t.id) &&
          !live.some(
            (s) =>
              s.teacherId === t.id &&
              s.day === target.day &&
              s.period === target.period,
          ) &&
          !st.subs.some(
            (x) =>
              x.date === clock.date &&
              x.period === target.period &&
              x.substituteId === t.id &&
              x.sectionId !== target.sectionId,
          ),
      )
      .map((t) => {
        const periodsToday = dayLoad(
          st,
          sections,
          t.id,
          target.day,
          clock.date,
        );
        return {
          teacherId: t.id,
          name: t.name,
          sameSubject: teaches(t.id),
          periodsToday,
          weeklyLoad: load.get(t.id) ?? 0,
          wouldExceedDaily: periodsToday + 1 > DAILY_MAX,
        };
      })
      .sort(
        (a, b) =>
          Number(b.sameSubject) - Number(a.sameSubject) ||
          a.periodsToday - b.periodsToday ||
          a.weeklyLoad - b.weeklyLoad ||
          a.name.localeCompare(b.name),
      );
    const bell = st.bell.find((b) => b.number === target.period)!;
    return {
      label: sec.label,
      subject: slot.subject,
      away: nameOf(slot.teacherId),
      date: clock.date,
      start: bell.start,
      end: bell.end,
      currentSubstituteId: subOf(st, clock.date, slot)?.substituteId ?? null,
      suggestions: all.slice(0, 3),
      all,
    };
  });

// ---------------------------------------------------------------------------
// Mutations
// ---------------------------------------------------------------------------

const fail = (
  error: Extract<MutationResult, { ok: false }>["error"],
  detail?: string,
): MutationResult => ({ ok: false, error, detail });
const touch = (st: State) => {
  st.updatedAt = `${now().date}T${now().time}`;
};

export async function editSlot(
  target: SlotTarget & { subject: string; teacherId: string | null },
): Promise<MutationResult> {
  await delay();
  const st = state();
  const sections = peekSections();
  const sec = sections.find((s) => s.id === target.sectionId);
  if (!sec) return fail("notFound");
  if (!peekSubjects(sec).some((s) => s.name === target.subject)) {
    return fail("subjectNotInSection");
  }
  if (target.teacherId) {
    const other = liveSlots(st, sections).find(
      (s) =>
        s.teacherId === target.teacherId &&
        s.day === target.day &&
        s.period === target.period &&
        s.sectionId !== target.sectionId,
    );
    if (other) {
      return fail(
        "teacherBusy",
        sections.find((x) => x.id === other.sectionId)!.label,
      );
    }
  }
  const key = slotKey(target.sectionId, target.day, target.period);
  st.slots.set(key, {
    sectionId: target.sectionId,
    day: target.day,
    period: target.period,
    subject: target.subject,
    teacherId: target.teacherId,
  });
  st.deliberate.delete(key);
  touch(st);
  return { ok: true };
}

export async function clearSlot(target: SlotTarget): Promise<MutationResult> {
  await delay();
  const st = state();
  if (!st.slots.delete(slotKey(target.sectionId, target.day, target.period))) {
    return fail("notFound");
  }
  st.subs = st.subs.filter(
    (x) =>
      !(
        x.sectionId === target.sectionId &&
        x.day === target.day &&
        x.period === target.period
      ),
  );
  touch(st);
  return { ok: true };
}

export async function assignSubstitute(
  target: SlotTarget & { substituteId: string },
): Promise<MutationResult> {
  await delay();
  const st = state();
  const clock = now();
  ensureSeeded(clock.date);
  const sections = peekSections();
  if (!st.slots.has(slotKey(target.sectionId, target.day, target.period))) {
    return fail("notFound");
  }
  if (isAway(target.substituteId)) return fail("teacherAway");
  const teaching = liveSlots(st, sections).find(
    (s) =>
      s.teacherId === target.substituteId &&
      s.day === target.day &&
      s.period === target.period,
  );
  const covering = st.subs.find(
    (x) =>
      x.date === clock.date &&
      x.period === target.period &&
      x.substituteId === target.substituteId &&
      x.sectionId !== target.sectionId,
  );
  if (teaching || covering) {
    const id = teaching?.sectionId ?? covering!.sectionId;
    return fail("teacherBusy", sections.find((x) => x.id === id)?.label);
  }
  st.subs = st.subs.filter(
    (x) =>
      !(
        x.date === clock.date &&
        x.sectionId === target.sectionId &&
        x.period === target.period
      ),
  );
  st.subs.push({
    date: clock.date,
    sectionId: target.sectionId,
    day: target.day,
    period: target.period,
    substituteId: target.substituteId,
  });
  touch(st);
  return { ok: true };
}

export async function removeSubstitute(
  target: SlotTarget,
): Promise<MutationResult> {
  await delay();
  const st = state();
  const clock = now();
  const before = st.subs.length;
  st.subs = st.subs.filter(
    (x) =>
      !(
        x.date === clock.date &&
        x.sectionId === target.sectionId &&
        x.period === target.period
      ),
  );
  if (st.subs.length === before) return fail("notFound");
  touch(st);
  return { ok: true };
}

export async function updateBellSchedule(input: {
  periods: BellPeriod[];
  perDay: Record<Day, number>;
}): Promise<MutationResult> {
  await delay();
  const st = state();
  const { periods } = input;
  if (!periods.some((p) => p.type === "lesson")) return fail("noLessons");
  for (let i = 0; i < periods.length; i++) {
    const p = periods[i]!;
    if (toMinutes(p.end) - toMinutes(p.start) < MIN_PERIOD_MINUTES) {
      return fail("tooShort");
    }
    const prev = periods[i - 1];
    if (prev && toMinutes(p.start) < toMinutes(prev.end)) {
      return fail(
        toMinutes(p.start) < toMinutes(prev.start) ? "order" : "overlap",
      );
    }
  }
  let n = 0;
  st.bell = periods.map((p) => ({
    ...p,
    number: p.type === "lesson" ? ++n : null,
  }));
  st.perDay = Object.fromEntries(
    DAYS.map((d) => [d, Math.min(input.perDay[d] ?? n, n)]),
  ) as Record<Day, number>;
  touch(st);
  return { ok: true };
}
