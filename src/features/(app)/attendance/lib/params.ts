import { mockSession } from "@/config/permissions";
import { isSchoolDay, nearestSchoolDay } from "@/lib/mock/calendar";
import {
  DIRS,
  RANGES,
  SECTION_FILTERS,
  SECTION_SORTS,
  VIEWS,
  type Filters,
  type Scope,
} from "@/lib/mock/attendance-shared";
import { SNAPSHOT_AT } from "@/lib/mock/today";

export type Params = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const pick = <T extends string>(
  v: string | undefined,
  allowed: readonly T[],
  fallback: T,
) => (allowed.includes(v as T) ? (v as T) : fallback);

export const scope: Scope = {
  role: mockSession.role,
  teacherId: mockSession.teacherId,
  studentId: mockSession.studentId,
  guardianId: mockSession.guardianId,
};

/** The mock clock's date; in development MOCK_NOW moves it. */
export function mockToday() {
  const override =
    process.env.NODE_ENV === "development" ? process.env.MOCK_NOW : undefined;
  return (
    override && /^\d{4}-\d{2}-\d{2}/.test(override) ? override : SNAPSHOT_AT
  ).slice(0, 10);
}

/** Everything the page reads from the URL. Unknown values fall back to the defaults. */
export function parseParams(params: Params) {
  const today = mockToday();
  const asked = one(params.date);
  const date =
    asked && /^\d{4}-\d{2}-\d{2}$/.test(asked) && asked <= today
      ? asked
      : today;
  const filters: Filters = {
    status: pick(one(params.status), SECTION_FILTERS, "all"),
    range: pick(one(params.range), RANGES, "30d"),
    sort: pick(one(params.sort), SECTION_SORTS, "section"),
    dir: pick(one(params.dir), DIRS, "asc"),
  };
  const month = /^\d{4}-\d{2}$/.test(one(params.month) ?? "")
    ? one(params.month)!
    : date.slice(0, 7);
  return {
    // Teachers, students and parents do not get the school-wide overview.
    view:
      scope.role === "owner" || scope.role === "principal"
        ? pick(one(params.view), VIEWS, "overview")
        : "register",
    date,
    today,
    section: one(params.section) ?? null,
    month,
    mark: one(params.mark) ?? null,
    child: one(params.child) ?? null,
    filters,
  };
}

const DEFAULTS: Record<string, string> = {
  view: "overview",
  status: "all",
  range: "30d",
  sort: "section",
  dir: "asc",
};

/** An /attendance URL with the given params, leaving out the defaults. */
export function attendanceHref(
  next: Record<string, string | null | undefined>,
) {
  const q = new URLSearchParams();
  for (const [key, value] of Object.entries(next)) {
    if (value && DEFAULTS[key] !== value) q.set(key, value);
  }
  const text = q.toString();
  return text ? `/attendance?${text}` : "/attendance";
}

/** The mark page for a section; today is the default date. */
export const markHref = (sectionId: string, date: string, today: string) =>
  `/attendance/${sectionId}${date === today ? "" : `?date=${date}`}`;

export const stepSchoolDay = (date: string, step: 1 | -1) =>
  nearestSchoolDay(date, step);
export { isSchoolDay };

export const telHref = (phone: string) => `tel:${phone.replace(/-/g, "")}`;
export const whatsappNumber = (phone: string) =>
  `92${phone.replace(/\D/g, "").slice(1)}`;
export const monthLabelKey = (month: string) => month;
