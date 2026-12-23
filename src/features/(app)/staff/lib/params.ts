import { mockSession } from "@/config/permissions";
import { nearestSchoolDay, isSchoolDay } from "@/lib/mock/calendar";
import {
  ATTENDANCE_SUBS,
  DAY_FILTERS,
  DEFAULT_FILTERS,
  DIRS,
  EMPLOYMENT_TYPES,
  FLAGS,
  CATEGORIES,
  LEAVE_STATUSES,
  LEAVE_TYPES,
  PAGE_SIZES,
  PROFILE_TABS,
  SORTS,
  STAFF_STATUSES,
  VIEWS,
  type Filters,
  type LeaveFilters,
  type ProfileTab,
  type Scope,
  type View,
} from "@/lib/mock/staff-shared";
import { SNAPSHOT_AT } from "@/lib/mock/today";

export type Params = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const pick = <T extends string>(
  v: string | undefined,
  allowed: readonly T[],
  fallback: T,
) => (allowed.includes(v as T) ? (v as T) : fallback);
const isDate = (v: string | undefined): v is string =>
  /^\d{4}-\d{2}-\d{2}$/.test(v ?? "");

/** Who is looking. The principal is the staff member o-01; the owner is not on the staff list. */
export const scope: Scope = {
  role: mockSession.role,
  staffId:
    mockSession.role === "principal"
      ? "o-01"
      : mockSession.role === "teacher"
        ? mockSession.teacherId
        : null,
};

/** The mock clock's date; in development MOCK_NOW moves it. */
export function mockToday() {
  const override =
    process.env.NODE_ENV === "development" ? process.env.MOCK_NOW : undefined;
  return (
    override && /^\d{4}-\d{2}-\d{2}/.test(override) ? override : SNAPSHOT_AT
  ).slice(0, 10);
}

export function parseFilters(params: Params): Filters {
  const size = Number(one(params.pageSize));
  return {
    q: one(params.q)?.slice(0, 80) ?? "",
    category: pick(one(params.category), ["all", ...CATEGORIES], "all"),
    designation: one(params.designation) ?? "",
    department: one(params.department) ?? "",
    type: pick(one(params.type), ["all", ...EMPLOYMENT_TYPES], "all"),
    status: pick(one(params.status), STAFF_STATUSES, "active"),
    today: pick(one(params.today), DAY_FILTERS, "all"),
    flag: pick(one(params.flag), FLAGS, "all"),
    sort: pick(one(params.sort), SORTS, DEFAULT_FILTERS.sort),
    dir: pick(one(params.dir), DIRS, DEFAULT_FILTERS.dir),
    page: Math.max(1, Math.floor(Number(one(params.page))) || 1),
    pageSize: PAGE_SIZES.find((n) => n === size) ?? DEFAULT_FILTERS.pageSize,
  };
}

export function parseParams(params: Params) {
  const today = mockToday();
  const asked = one(params.date);
  const date = isDate(asked) && asked <= today ? asked : today;
  const month = /^\d{4}-\d{2}$/.test(one(params.month) ?? "")
    ? one(params.month)!
    : date.slice(0, 7);
  const leave: LeaveFilters = {
    status: pick(one(params.status), ["all", ...LEAVE_STATUSES], "all"),
    type: pick(one(params.type), ["all", ...LEAVE_TYPES], "all"),
    month: /^\d{4}-\d{2}$/.test(one(params.month) ?? "")
      ? one(params.month)!
      : "",
  };
  return {
    view: pick<View>(one(params.view), VIEWS, "directory"),
    sub: pick(one(params.sub), ATTENDANCE_SUBS, "day"),
    attendanceStatus: pick(one(params.status), DAY_FILTERS, "all"),
    date,
    today,
    month,
    leave,
    filters: parseFilters(params),
  };
}

export const parseTab = (params: Params): ProfileTab =>
  pick(one(params.tab), PROFILE_TABS, "overview");

const DEFAULTS: Record<string, string> = {
  view: "directory",
  sub: "day",
  status: "active",
  category: "all",
  type: "all",
  today: "all",
  flag: "all",
  sort: "name",
  dir: "asc",
  page: "1",
  pageSize: "25",
};

/** A /staff URL with the given params, leaving out the defaults. */
export function staffHref(
  next: Record<string, string | number | null | undefined>,
  view?: View,
) {
  const q = new URLSearchParams();
  const all = { ...next, ...(view ? { view } : {}) };
  for (const [key, raw] of Object.entries(all)) {
    const value = raw === null || raw === undefined ? "" : String(raw);
    if (!value) continue;
    // "status" defaults differ by view: the directory's is active, the others' is all.
    const base =
      key === "status" && (all.view ?? "directory") !== "directory"
        ? "all"
        : DEFAULTS[key];
    if (base !== value) q.set(key, value);
  }
  const text = q.toString();
  return text ? `/staff?${text}` : "/staff";
}

export const profileHref = (id: string, tab?: ProfileTab) =>
  tab && tab !== "overview" ? `/staff/${id}?tab=${tab}` : `/staff/${id}`;

export const stepSchoolDay = (date: string, step: 1 | -1) =>
  nearestSchoolDay(date, step);
export { isSchoolDay };

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
export const telHref = (phone: string) => `tel:${phone.replace(/-/g, "")}`;
export const whatsappNumber = (phone: string) =>
  `92${phone.replace(/\D/g, "").slice(1)}`;
