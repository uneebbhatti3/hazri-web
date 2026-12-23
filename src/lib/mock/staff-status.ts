// The one source of who is in, on leave or absent. The school model (dashboard), the timetable and the
// staff pages all read a person's status here, so they cannot disagree. Holds the leave requests, the
// attendance overrides and the audit trail; staff.ts holds the people and the async client.
// No dependency on school.ts or the timetable, so both can import it.
import { YEAR_SCHOOL_DAYS, YEAR_START, isSchoolDay } from "./calendar.ts";
import { rand } from "./random.ts";
import {
  addDays,
  workingDays,
  type AuditAction,
  type AuditEvent,
  type AttendanceStatus,
  type DayStatus,
  type LeaveRequest,
  type LeaveType,
  type StaffAttendanceRecord,
} from "./staff-shared.ts";
import { TODAY } from "./today.ts";

const pad2 = (n: number) => String(n).padStart(2, "0");

/** Ids of the 60 people at the school, in the order the roster lists them. */
export const ROSTER_IDS: readonly string[] = [
  ...Array.from({ length: 46 }, (_, i) => `t-${pad2(i + 1)}`),
  "a-01",
  "a-02",
  ...Array.from({ length: 8 }, (_, i) => `o-${pad2(i + 1)}`),
  ...Array.from({ length: 4 }, (_, i) => `g-${pad2(i + 1)}`),
];

/** The five who are absent today (the three on leave come from approved leave below). */
const TODAY_ABSENT = new Set(["t-11", "t-23", "t-30", "t-38", "g-03"]);
/** People who are often absent or late, so the list of frequent absentees has names. */
export const FREQUENT = new Set(["t-09", "t-14", "t-33", "o-05", "g-02"]);

const hash = (id: string) =>
  [...id].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 7);
const dayNo = (date: string) =>
  Math.floor(Date.parse(`${date}T00:00:00Z`) / 86_400_000);

/** What the seeded register says about a person on a school day up to today. Same on server and client. */
export function seededStatus(
  id: string,
  date: string,
): AttendanceStatus | null {
  if (!isSchoolDay(date) || date < YEAR_START || date > TODAY) return null;
  // Staff added since the seed have no history, only what is marked for them.
  if (core().joined.has(id)) return null;
  if (date === TODAY) {
    if (TODAY_ABSENT.has(id)) return "absent";
    return rand(hash(id), 1212) < 0.04 ? "late" : "present";
  }
  const r = rand(hash(id), dayNo(date));
  const [absent, late] = FREQUENT.has(id) ? [0.12, 0.14] : [0.02, 0.04];
  return r < absent ? "absent" : r < absent + late ? "late" : "present";
}

// ---------------------------------------------------------------------------
// Leave
// ---------------------------------------------------------------------------

const REASONS: Record<LeaveType, readonly string[]> = {
  casual: [
    "Family function out of town",
    "Personal work at the bank and tax office",
    "Relative's wedding",
    "House shifting",
  ],
  sick: [
    "Fever and flu, doctor advised rest",
    "Dental surgery",
    "Back pain, under treatment",
    "Stomach infection",
  ],
  annual: [
    "Travelling to the village for Eid holidays",
    "Umrah",
    "Family trip to the north",
  ],
  unpaid: ["Extended family matter", "Personal reasons"],
};

const leave = (
  l: Omit<LeaveRequest, "days" | "decisionComment"> &
    Partial<Pick<LeaveRequest, "decisionComment">>,
): LeaveRequest => ({
  decisionComment: null,
  ...l,
  days: workingDays(l.from, l.to),
});

/** Earlier leave through the year, then the three on leave today and the three waiting for a decision. */
function seedLeaves(): LeaveRequest[] {
  const out: LeaveRequest[] = [];
  const busy = new Set(["t-04", "t-17", "a-02", "t-06", "t-27", "o-03"]);
  const days = YEAR_SCHOOL_DAYS.filter(
    (d) => d >= "2026-04-06" && d <= "2026-12-03",
  );
  const taken = new Map<string, [string, string][]>();
  for (let k = 0, n = 0; n < 27 && k < 400; k++) {
    const id = ROSTER_IDS[Math.floor(rand(k, 1) * ROSTER_IDS.length)]!;
    if (busy.has(id)) continue;
    const i = Math.floor(rand(k, 2) * (days.length - 3));
    const len = 1 + Math.floor(rand(k, 3) * 3);
    const from = days[i]!;
    const to = days[i + len - 1]!;
    const mine = taken.get(id) ?? [];
    if (mine.some(([a, b]) => from <= b && to >= a)) continue;
    taken.set(id, [...mine, [from, to]]);
    const t = rand(k, 4);
    const type: LeaveType =
      t < 0.45 ? "casual" : t < 0.75 ? "sick" : t < 0.95 ? "annual" : "unpaid";
    const status =
      n % 9 === 4 ? "rejected" : n % 11 === 7 ? "cancelled" : "approved";
    const reasons = REASONS[type];
    n++;
    out.push(
      leave({
        id: `lr-${pad2(n)}`,
        staffId: id,
        type,
        from,
        to,
        reason: reasons[Math.floor(rand(k, 5) * reasons.length)]!,
        status,
        requestedOn: addDays(from, -3),
        decidedBy: status === "cancelled" ? null : n % 2 ? "o-01" : "owner",
        decidedOn: status === "cancelled" ? null : addDays(from, -2),
        decisionComment:
          status === "rejected" ? "Exams that week, please apply again" : null,
      }),
    );
  }
  out.push(
    leave({
      id: "lr-28",
      staffId: "t-04",
      type: "sick",
      from: "2026-12-11",
      to: "2026-12-12",
      reason: "Fever and flu, doctor advised rest",
      status: "approved",
      requestedOn: "2026-12-10",
      decidedBy: "o-01",
      decidedOn: "2026-12-10",
    }),
    leave({
      id: "lr-29",
      staffId: "t-17",
      type: "casual",
      from: "2026-12-12",
      to: "2026-12-14",
      reason: "Family function out of town",
      status: "approved",
      requestedOn: "2026-12-08",
      decidedBy: "owner",
      decidedOn: "2026-12-09",
    }),
    leave({
      id: "lr-30",
      staffId: "a-02",
      type: "annual",
      from: "2026-12-10",
      to: "2026-12-15",
      reason: "Travelling to Karachi for a wedding",
      status: "approved",
      requestedOn: "2026-12-01",
      decidedBy: "owner",
      decidedOn: "2026-12-02",
    }),
    leave({
      id: "lr-31",
      staffId: "t-06",
      type: "casual",
      from: "2026-12-14",
      to: "2026-12-15",
      reason: "Relative's wedding",
      status: "pending",
      requestedOn: "2026-12-09",
      decidedBy: null,
      decidedOn: null,
    }),
    leave({
      id: "lr-32",
      staffId: "t-27",
      type: "sick",
      from: "2026-12-16",
      to: "2026-12-16",
      reason: "Dental surgery",
      status: "pending",
      requestedOn: "2026-12-10",
      decidedBy: null,
      decidedOn: null,
    }),
    leave({
      id: "lr-33",
      staffId: "o-03",
      type: "casual",
      from: "2026-12-18",
      to: "2026-12-19",
      reason: "House shifting",
      status: "pending",
      requestedOn: "2026-12-11",
      decidedBy: null,
      decidedOn: null,
    }),
  );
  return out;
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

type Core = {
  version: 1;
  leaves: LeaveRequest[];
  /** Attendance marked or corrected since the seed. Key: staffId|date. */
  overrides: Map<string, StaffAttendanceRecord>;
  /** Staff whose employment ended: the day they left. */
  ended: Map<string, string>;
  /** Staff added after the seed: the day they joined and whether they teach. */
  joined: Map<string, { on: string; teacher: boolean }>;
  audit: AuditEvent[];
  seq: number;
};
const g = globalThis as unknown as { __hazriStaffCore?: Core };
export const core = (): Core =>
  (g.__hazriStaffCore =
    g.__hazriStaffCore?.version === 1
      ? g.__hazriStaffCore
      : {
          version: 1,
          leaves: seedLeaves(),
          overrides: new Map(),
          ended: new Map(),
          joined: new Map(),
          audit: [],
          seq: 100,
        });

export const nextId = (prefix: string) => `${prefix}-${++core().seq}`;

export function logAudit(
  by: string,
  staffId: string,
  action: AuditAction,
  data: Record<string, string> = {},
  at = `${TODAY}T09:42:00+05:00`,
) {
  const c = core();
  c.audit.unshift({ id: nextId("ev"), at, by, staffId, action, data });
}

export const recordKey = (id: string, date: string) => `${id}|${date}`;

/** The leave covering a person on a date, if any is approved. */
export const leaveOn = (id: string, date: string) =>
  core().leaves.find(
    (l) =>
      l.staffId === id &&
      l.status === "approved" &&
      l.from <= date &&
      date <= l.to,
  ) ?? null;

/** What the record says on a date: a correction first, then the seeded register. */
export const recordedStatus = (id: string, date: string) =>
  core().overrides.get(recordKey(id, date))?.status ?? seededStatus(id, date);

/**
 * A person's status on a school day: on leave when approved leave covers it, else their record
 * (Present, Late or Absent), else Not marked. Null when it is not a school day or they were not employed.
 */
export function statusOn(id: string, date: string): DayStatus | null {
  const c = core();
  const left = c.ended.get(id);
  if (left && date > left) return null;
  const joined = c.joined.get(id);
  if (joined && date < joined.on) return null;
  if (!isSchoolDay(date) || date < YEAR_START) return null;
  if (leaveOn(id, date)) return "leave";
  return recordedStatus(id, date) ?? "notMarked";
}

export const pendingLeaveCount = () =>
  core().leaves.filter((l) => l.status === "pending").length;

/** Whether a person still works here. */
export const isActive = (id: string) => !core().ended.has(id);
