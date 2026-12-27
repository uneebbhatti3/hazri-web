// Student attendance for the owner's oversight and the class teachers' daily
// marking. Built on the shared attendance source (attendance-core.ts), so the
// dashboard, Classes and Students agree. The API replaces this file; see
// docs/mock-contract-attendance.md.
import {
  CORRECTION_WINDOW_DAYS,
  CUTOFF_MINUTES,
  LOW_SECTION,
  LOW_STUDENT,
  STREAK_DAYS,
  attended,
  attendedOf,
  recordKey,
  rosterOf,
  sectionDay,
  statusOn,
  type AttendanceStatus,
} from "./attendance-core.ts";
import type {
  AtRiskRow,
  CorrectInput,
  DaySummary,
  Filters,
  MutationResult,
  NotMarkedRow,
  Register,
  Roster,
  SaveInput,
  Scope,
  SectionRow,
} from "./attendance-shared.ts";
import {
  YEAR_SCHOOL_DAYS,
  isSchoolDay,
  nonSchoolReason,
  schoolDaysBack,
} from "./calendar.ts";
import { peekSections } from "./classes.ts";
import type { SectionView } from "./classes-shared.ts";
import { now } from "./clock.ts";
import { pad, rand } from "./random.ts";
import { getSchool, type School, type Student } from "./school.ts";
import { peek as peekStudents } from "./students.ts";
import { TODAY } from "./today.ts";

export * from "./attendance-shared.ts";

// ---------------------------------------------------------------------------
// Sections, teachers and who may see what
// ---------------------------------------------------------------------------

/** Fictional teacher numbers; none belongs to a real subscriber. */
const teacherPhone = (id: string | null) =>
  id ? `0311-${pad(Number(id.replace(/\D/g, "")), 7)}` : null;

function sectionsFor(scope: Scope, school: School) {
  return peekSections().filter(
    (s) =>
      school.classById.has(s.id) &&
      (scope.role !== "teacher" || s.teacherId === scope.teacherId),
  );
}

const sectionOf = (id: string) => peekSections().find((s) => s.id === id);

/** Who saved a section for a date and when: past days were marked by the class teacher. */
function markInfo(school: School, sec: SectionView, date: string) {
  const saved = school.attendance.marks.get(`${sec.id}|${date}`);
  if (saved) return saved;
  const back = schoolDaysBack(date);
  if (
    back === null ||
    back < 0 ||
    (back === 0 && !school.classById.get(sec.id)!.attendanceMarked)
  ) {
    return null;
  }
  const minute = 10 + Math.floor(rand(sec.id.length, back, 5) * 40);
  return { by: sec.teacherName ?? "—", at: `${date}T08:${pad(minute)}` };
}

const dayCounts = (school: School, id: string, date: string) =>
  sectionDay(school, id, date);

/** The page's "today": the mock clock. */
export const pageToday = () => now().date;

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

const range = (r: Filters["range"], date: string) => {
  const upTo = YEAR_SCHOOL_DAYS.filter((d) => d <= date);
  if (r === "30d") return upTo.slice(-30);
  if (r === "year") return upTo;
  const term2 = date >= "2026-10-01";
  return upTo.filter((d) => (term2 ? d >= "2026-10-01" : d < "2026-10-01"));
};

export const getDaySummary = (date: string, scope: Scope) =>
  load((scenario): DaySummary => {
    const school = getSchool();
    const sections = scenario === "empty" ? [] : sectionsFor(scope, school);
    const out: DaySummary = {
      date,
      reason: nonSchoolReason(date),
      rate: null,
      attended: 0,
      marked: 0,
      present: 0,
      late: 0,
      absent: 0,
      leave: 0,
      sectionsMarked: 0,
      sectionsTotal: sections.length,
    };
    if (out.reason) return out;
    for (const sec of sections) {
      const c = dayCounts(school, sec.id, date);
      if (!c.marked) continue;
      out.sectionsMarked++;
      out.marked += c.strength;
      out.present += c.present;
      out.late += c.late;
      out.absent += c.absent;
      out.leave += c.leave;
    }
    out.attended = out.present + out.late;
    out.rate = out.marked ? out.attended / out.marked : null;
    return out;
  });

/** Every section for a date, filtered and sorted. */
export const getSectionDays = (date: string, f: Filters, scope: Scope) =>
  load((scenario): SectionRow[] => {
    const school = getSchool();
    const days = YEAR_SCHOOL_DAYS.filter((d) => d <= date).slice(-10);
    const rows = (scenario === "empty" ? [] : sectionsFor(scope, school)).map(
      (sec): SectionRow => {
        const c = dayCounts(school, sec.id, date);
        const info = c.marked ? markInfo(school, sec, date) : null;
        const rate = c.marked && c.strength ? attendedOf(c) / c.strength : null;
        return {
          id: sec.id,
          label: sec.label,
          classId: sec.classId,
          teacherName: sec.teacherName,
          teacherPhone: teacherPhone(sec.teacherId),
          strength: c.strength,
          present: c.present,
          late: c.late,
          absent: c.absent,
          leave: c.leave,
          rate,
          status: !c.marked
            ? "notMarked"
            : rate !== null && rate < LOW_SECTION
              ? "low"
              : "ok",
          spark: days.map((d) => {
            const x = dayCounts(school, sec.id, d);
            return x.strength ? attendedOf(x) / x.strength : 0;
          }),
          markedBy: info?.by ?? null,
          markedAt: info?.at ?? null,
        };
      },
    );
    const shown = rows.filter((r) =>
      f.status === "not-marked"
        ? r.status === "notMarked"
        : f.status === "low"
          ? r.status === "low"
          : true,
    );
    const dir = f.dir === "desc" ? -1 : 1;
    const by: Record<
      Filters["sort"],
      (a: SectionRow, b: SectionRow) => number
    > = {
      section: () => 0,
      rate: (a, b) => (a.rate ?? 2) - (b.rate ?? 2),
      absent: (a, b) => a.absent + a.leave - (b.absent + b.leave),
    };
    return shown.sort((a, b) => dir * by[f.sort](a, b));
  });

/** Sections not marked for the date, with their class teacher's contact. */
export const getNotMarked = (date: string, scope: Scope) =>
  load((scenario): NotMarkedRow[] => {
    const school = getSchool();
    if (scenario === "empty" || nonSchoolReason(date) || date > pageToday())
      return [];
    const clock = now();
    const overdue = date < clock.date || clock.minutes >= CUTOFF_MINUTES;
    return sectionsFor(scope, school)
      .filter((s) => !dayCounts(school, s.id, date).marked)
      .map((s) => ({
        id: s.id,
        label: s.label,
        teacherName: s.teacherName,
        teacherPhone: teacherPhone(s.teacherId),
        overdue,
        minutesLate: overdue
          ? date < clock.date
            ? 24 * 60
            : clock.minutes - CUTOFF_MINUTES
          : 0,
      }));
  });

function guardianOf(studentId: string) {
  const { store } = peekStudents();
  const g = store.guardians.get(
    store.profiles.get(studentId)?.guardianIds[0] ?? "",
  );
  return { name: g?.name ?? "", phone: g?.phone ?? "" };
}

/** Students with a streak of 3 school days absent, or below the low line, for the range. */
export const getAtRisk = (
  date: string,
  r: Filters["range"],
  scope: Scope,
  limit = 10,
) =>
  load((scenario): { rows: AtRiskRow[]; total: number } => {
    const school = getSchool();
    if (scenario === "empty") return { rows: [], total: 0 };
    const days = range(r, date);
    const found: AtRiskRow[] = [];
    for (const sec of sectionsFor(scope, school)) {
      for (const st of rosterOf(school, sec.id)) {
        let counted = 0;
        let got = 0;
        let absentDays = 0;
        let streak = 0;
        for (const d of days) {
          const v = statusOn(school, st, d);
          if (v === null) continue;
          counted++;
          if (attended(v)) {
            got++;
            streak = 0;
          } else {
            absentDays++;
            streak = v === "absent" ? streak + 1 : 0;
          }
        }
        const percent = counted ? got / counted : null;
        if (
          streak >= STREAK_DAYS ||
          (percent !== null && percent < LOW_STUDENT)
        ) {
          const g = guardianOf(st.id);
          found.push({
            id: st.id,
            name: st.name,
            sectionLabel: sec.label,
            absentDays,
            streak,
            percent,
            guardianName: g.name,
            guardianPhone: g.phone,
          });
        }
      }
    }
    found.sort(
      (a, b) => b.streak - a.streak || (a.percent ?? 1) - (b.percent ?? 1),
    );
    return { rows: found.slice(0, limit), total: found.length };
  });

/** School-wide attendance for each school day in the range. */
export const getTrend = (date: string, r: Filters["range"], scope: Scope) =>
  load((scenario) => {
    const school = getSchool();
    if (scenario === "empty") return { points: [], average: null };
    const sections = sectionsFor(scope, school);
    const points = range(r, date).flatMap((d) => {
      let got = 0;
      let counted = 0;
      for (const s of sections) {
        const c = dayCounts(school, s.id, d);
        got += attendedOf(c);
        counted += c.strength;
      }
      return counted ? [{ date: d, rate: got / counted }] : [];
    });
    return {
      points,
      average: points.length
        ? points.reduce((n, p) => n + p.rate, 0) / points.length
        : null,
    };
  });

/** Average attendance for Monday to Saturday over the range. */
export const getWeekdayPattern = (
  date: string,
  r: Filters["range"],
  scope: Scope,
) =>
  load((scenario) => {
    const school = getSchool();
    if (scenario === "empty") return [];
    const sections = sectionsFor(scope, school);
    const by = new Map<number, number[]>();
    for (const d of range(r, date)) {
      let got = 0;
      let counted = 0;
      for (const s of sections) {
        const c = dayCounts(school, s.id, d);
        got += attendedOf(c);
        counted += c.strength;
      }
      if (!counted) continue;
      const wd = new Date(`${d}T12:00:00Z`).getUTCDay();
      by.set(wd, [...(by.get(wd) ?? []), got / counted]);
    }
    return [1, 2, 3, 4, 5, 6].flatMap((wd) => {
      const v = by.get(wd);
      return v?.length
        ? [
            {
              weekday: wd,
              rate: v.reduce((n, x) => n + x, 0) / v.length,
              days: v.length,
            },
          ]
        : [];
    });
  });

// Roster and register ---------------------------------------------------------

/** May this role save or correct this section on this date, and does a correction need a reason? */
function permissionFor(scope: Scope, sectionId: string, date: string) {
  const sec = sectionOf(sectionId);
  const back = schoolDaysBack(date);
  const own = scope.role !== "teacher" || sec?.teacherId === scope.teacherId;
  const inWindow =
    back !== null && back <= CORRECTION_WINDOW_DAYS && date <= pageToday();
  const pastOk = scope.role === "owner" || scope.role === "principal";
  return {
    editable: Boolean(
      own &&
      (pastOk || inWindow) &&
      (scope.role === "owner" ||
        scope.role === "principal" ||
        scope.role === "teacher"),
    ),
    needsReason: date !== pageToday(),
  };
}

export const getRoster = (sectionId: string, date: string, scope: Scope) =>
  load((scenario): Roster | null => {
    const school = getSchool();
    const sec = sectionOf(sectionId);
    if (!sec || !school.classById.has(sectionId) || scenario === "empty")
      return null;
    if (scope.role === "teacher" && sec.teacherId !== scope.teacherId)
      return null;
    const reason = nonSchoolReason(date);
    const blocked = reason ?? (date > pageToday() ? "future" : null);
    const c = dayCounts(school, sectionId, date);
    const info = c.marked ? markInfo(school, sec, date) : null;
    const perm = permissionFor(scope, sectionId, date);
    return {
      sectionId,
      label: sec.label,
      date,
      blocked,
      marked: c.marked,
      markedBy: info?.by ?? null,
      markedAt: info?.at ?? null,
      editable: perm.editable && !blocked,
      needsReason: perm.needsReason,
      rows: rosterOf(school, sectionId)
        .filter((st) => date >= st.admittedOn)
        .map((st) => ({
          studentId: st.id,
          roll: st.roll,
          name: st.name,
          // Everyone starts as present, so marking is mostly tapping the exceptions.
          status: statusOn(school, st, date) ?? "present",
          note: school.attendance.notes.get(recordKey(st.id, date)) ?? "",
          edited: school.attendance.edited.has(recordKey(st.id, date)),
        })),
    };
  });

export const getRegister = (sectionId: string, month: string, scope: Scope) =>
  load((scenario): Register | null => {
    const school = getSchool();
    const sec = sectionOf(sectionId);
    if (!sec || !school.classById.has(sectionId) || scenario === "empty")
      return null;
    if (scope.role === "teacher" && sec.teacherId !== scope.teacherId)
      return null;
    const [y, m] = month.split("-").map(Number) as [number, number];
    const length = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const days = Array.from({ length }, (_, i) => {
      const date = `${month}-${pad(i + 1)}`;
      return { date, day: i + 1, reason: nonSchoolReason(date) };
    });
    const totals = days.map(() => ({ attended: 0, counted: 0 }));
    const rows = rosterOf(school, sectionId).map((st) => {
      let present = 0;
      let absent = 0;
      const cells = days.map((d, i) => {
        const v = statusOn(school, st, d.date);
        if (v === null) return null;
        totals[i]!.counted++;
        if (attended(v)) {
          present++;
          totals[i]!.attended++;
        } else absent++;
        return v;
      });
      return {
        studentId: st.id,
        roll: st.roll,
        name: st.name,
        cells,
        present,
        absent,
        percent: present + absent ? present / (present + absent) : null,
      };
    });
    const got = totals.reduce((n, t) => n + t.attended, 0);
    const counted = totals.reduce((n, t) => n + t.counted, 0);
    return {
      sectionId,
      label: sec.label,
      month,
      teacherName: sec.teacherName,
      room: sec.room,
      average: counted ? got / counted : null,
      days,
      rows,
      totals,
      editable:
        scope.role === "owner" ||
        scope.role === "principal" ||
        (scope.role === "teacher" && sec.teacherId === scope.teacherId),
    };
  });

/** A parent's children, from the guardian links. */
export const getChildren = (guardianId: string) =>
  load(() => {
    const school = getSchool();
    const { store } = peekStudents();
    return school.students
      .filter((s: Student) =>
        store.profiles.get(s.id)?.guardianIds.includes(guardianId),
      )
      .map((s) => ({ id: s.id, name: s.name }));
  });

// ---------------------------------------------------------------------------
// Mutations
// ---------------------------------------------------------------------------

const fail = (
  error: Extract<MutationResult, { ok: false }>["error"],
  detail?: string,
): MutationResult => ({ ok: false, error, detail });

/** Saves a whole section for a date. Everyone gets an explicit status; saving an already-marked day marks changes as edited. */
export async function saveSection(
  input: SaveInput,
  scope: Scope,
): Promise<MutationResult> {
  await delay();
  const school = getSchool();
  const sec = sectionOf(input.sectionId);
  if (!sec || !school.classById.has(input.sectionId)) return fail("notFound");
  if (nonSchoolReason(input.date))
    return fail("notSchoolDay", nonSchoolReason(input.date) ?? undefined);
  if (input.date > pageToday()) return fail("future");
  if (!permissionFor(scope, input.sectionId, input.date).editable) {
    return fail(
      scope.role === "teacher" && sec.teacherId === scope.teacherId
        ? "windowClosed"
        : "forbidden",
    );
  }
  const already =
    isSchoolDay(input.date) &&
    dayCounts(school, input.sectionId, input.date).marked;
  const roster = new Map(
    rosterOf(school, input.sectionId).map((s) => [s.id, s]),
  );
  for (const r of input.records) {
    const st = roster.get(r.studentId);
    if (!st || input.date < st.admittedOn) continue;
    const key = recordKey(r.studentId, input.date);
    const before = already ? statusOn(school, st, input.date) : null;
    school.attendance.overrides.set(key, r.status);
    if (r.note.trim()) school.attendance.notes.set(key, r.note.trim());
    else school.attendance.notes.delete(key);
    if (already && before !== r.status) school.attendance.edited.add(key);
  }
  if (input.date === TODAY)
    school.classById.get(input.sectionId)!.attendanceMarked = true;
  school.attendance.marks.set(`${input.sectionId}|${input.date}`, {
    by: scope.role === "teacher" ? (sec.teacherName ?? "Teacher") : "Owner",
    at: `${now().date}T${now().time}`,
  });
  school.version++;
  return { ok: true };
}

/** Corrects one student's record. A day other than today needs a reason. */
export async function correctRecord(
  input: CorrectInput,
  scope: Scope,
): Promise<MutationResult> {
  await delay();
  const school = getSchool();
  const st = school.students.find((s) => s.id === input.studentId);
  if (!st) return fail("notFound");
  if (nonSchoolReason(input.date))
    return fail("notSchoolDay", nonSchoolReason(input.date) ?? undefined);
  if (input.date > pageToday()) return fail("future");
  const perm = permissionFor(scope, st.classId, input.date);
  if (!perm.editable)
    return fail(scope.role === "teacher" ? "windowClosed" : "forbidden");
  if (perm.needsReason && !input.reason.trim()) return fail("reasonRequired");
  if (statusOn(school, st, input.date) === null) return fail("invalid");
  const key = recordKey(st.id, input.date);
  school.attendance.overrides.set(key, input.status);
  school.attendance.edited.add(key);
  const note = [input.note.trim(), input.reason.trim()]
    .filter(Boolean)
    .join(" · ");
  if (note) school.attendance.notes.set(key, note);
  school.version++;
  return { ok: true };
}

/** For the tests. */
export const peekAttendance = () => ({ school: getSchool() });
export { LOW_SECTION, LOW_STUDENT } from "./attendance-core.ts";
export type { AttendanceStatus };
