import { mockSession } from "@/config/permissions";
import {
  DAYS,
  ISSUE_KINDS,
  VIEWS,
  type Day,
  type IssueKind,
  type View,
} from "@/lib/mock/timetable-shared";

export type Params = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const pick = <T extends string>(
  v: string | undefined,
  allowed: readonly T[],
) => (allowed.includes(v as T) ? (v as T) : null);

/** Everything the page reads from the URL. Unknown values are ignored. */
export function parseParams(params: Params) {
  const lock = lockFor(mockSession.role);
  return {
    view: lock?.view ?? pick(one(params.view), VIEWS) ?? "today",
    section: lock?.section ?? one(params.section) ?? null,
    teacher: lock?.teacher ?? one(params.teacher) ?? null,
    day: pick(one(params.day), DAYS) as Day | null,
    uncovered: one(params.uncovered) === "1",
    issue: pick(one(params.issue), ISSUE_KINDS) as IssueKind | null,
    all: one(params.all) === "1",
    lock,
  };
}

/** A teacher sees only their own week; a student or parent only their section's. */
export function lockFor(
  role: string,
): { view: View; section: string | null; teacher: string | null } | null {
  if (role === "teacher")
    return { view: "teacher", section: null, teacher: mockSession.teacherId };
  if (role === "student" || role === "parent") {
    return { view: "section", section: mockSession.sectionId, teacher: null };
  }
  return null;
}

/** A /timetable URL with the given params, leaving out the empty ones. */
export function timetableHref(next: Record<string, string | null | undefined>) {
  const q = new URLSearchParams();
  for (const [key, value] of Object.entries(next)) {
    if (value && !(key === "view" && value === "today")) q.set(key, value);
  }
  const text = q.toString();
  return text ? `/timetable?${text}` : "/timetable";
}
