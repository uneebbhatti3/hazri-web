import {
  DEFAULT_FILTERS,
  SORTS,
  STATUS_FILTERS,
  WINGS,
  type Filters,
} from "@/lib/mock/classes-shared";

export type Params = Record<string, string | string[] | undefined>;
export const SHEET_TABS = [
  "overview",
  "students",
  "subjects",
  "attendance",
  "fees",
] as const;
export type SheetTab = (typeof SHEET_TABS)[number];

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const pick = <T extends string>(
  v: string | undefined,
  allowed: readonly T[],
  fallback: T,
) => (allowed.includes(v as T) ? (v as T) : fallback);

/** Everything the list, cards and sheet read from the URL. Unknown values fall back to the defaults. */
export function parseParams(params: Params) {
  const filters: Filters = {
    q: one(params.q)?.slice(0, 80) ?? DEFAULT_FILTERS.q,
    wing: pick(one(params.wing), ["all", ...WINGS], DEFAULT_FILTERS.wing),
    status: pick(one(params.status), STATUS_FILTERS, DEFAULT_FILTERS.status),
    sort: pick(one(params.sort), SORTS, DEFAULT_FILTERS.sort),
  };
  return {
    filters,
    section: one(params.section) ?? null,
    tab: pick(one(params.tab), SHEET_TABS, "overview"),
  };
}

/** A /classes URL with the given params, leaving out anything that is the default. */
export function classesHref(next: Record<string, string | null | undefined>) {
  const q = new URLSearchParams();
  for (const [key, value] of Object.entries(next)) {
    if (value && value !== "all" && value !== "order") q.set(key, value);
  }
  const text = q.toString();
  return text ? `/classes?${text}` : "/classes";
}
