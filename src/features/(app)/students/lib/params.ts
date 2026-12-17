import {
  ATTENDANCE_FILTERS,
  DEFAULT_FILTERS,
  DIRS,
  FEES_FILTERS,
  PAGE_SIZES,
  RECORD_FILTERS,
  SORTS,
  STATUS_FILTERS,
  type Filters,
} from "@/lib/mock/students-shared";

export type Params = Record<string, string | string[] | undefined>;
export const PROFILE_TABS = [
  "overview",
  "attendance",
  "fees",
  "results",
] as const;
export type ProfileTab = (typeof PROFILE_TABS)[number];

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const pick = <T extends string>(
  v: string | undefined,
  allowed: readonly T[],
  fallback: T,
) => (allowed.includes(v as T) ? (v as T) : fallback);

/** Everything the list reads from the URL. Unknown values fall back to the defaults. */
export function parseFilters(params: Params): Filters {
  const size = Number(one(params.pageSize));
  return {
    q: one(params.q)?.slice(0, 80) ?? "",
    class: one(params.class) ?? "",
    section: one(params.section) ?? "",
    status: pick(one(params.status), STATUS_FILTERS, DEFAULT_FILTERS.status),
    fees: pick(one(params.fees), FEES_FILTERS, "all"),
    attendance: pick(one(params.attendance), ATTENDANCE_FILTERS, "all"),
    record: pick(one(params.record), RECORD_FILTERS, "all"),
    sort: pick(one(params.sort), SORTS, DEFAULT_FILTERS.sort),
    dir: pick(one(params.dir), DIRS, DEFAULT_FILTERS.dir),
    page: Math.max(1, Math.floor(Number(one(params.page))) || 1),
    pageSize: PAGE_SIZES.find((n) => n === size) ?? DEFAULT_FILTERS.pageSize,
  };
}

export const parseTab = (params: Params): ProfileTab =>
  pick(one(params.tab), PROFILE_TABS, "overview");
export const wantsAdd = (params: Params) => one(params.add) === "1";

const DEFAULTS: Record<string, string> = {
  status: "active",
  fees: "all",
  attendance: "all",
  record: "all",
  sort: "class",
  dir: "asc",
  page: "1",
  pageSize: "25",
};

/** A /students URL with the given params, leaving out anything that is the default. */
export function studentsHref(
  next: Record<string, string | number | null | undefined>,
) {
  const q = new URLSearchParams();
  for (const [key, raw] of Object.entries(next)) {
    const value = raw === null || raw === undefined ? "" : String(raw);
    if (value && DEFAULTS[key] !== value) q.set(key, value);
  }
  const text = q.toString();
  return text ? `/students?${text}` : "/students";
}

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

/** "0300-0000123" as the number WhatsApp wants: 923000000123. */
export const whatsappNumber = (phone: string) =>
  `92${phone.replace(/\D/g, "").slice(1)}`;
export const telHref = (phone: string) => `tel:${phone.replace(/-/g, "")}`;
