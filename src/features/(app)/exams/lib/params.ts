import {
  DEFAULT_FILTERS,
  EXAM_STATUSES,
  EXAM_TYPES,
  PAGE_SIZES,
  SORTS,
  TABS,
  WINGS,
  type ExamFilters,
  type Tab,
  type TrendGroup,
} from "@/lib/mock/exams-shared";
import { termOf } from "@/lib/mock/school";

export type Params = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const pick = <T extends string>(
  v: string | undefined,
  allowed: readonly T[],
  fallback: T,
) => (allowed.includes(v as T) ? (v as T) : fallback);
const text = (v: string | undefined, max = 80) => v?.slice(0, max) ?? "";

/** What the overview reads from the URL. Unknown values fall back to the defaults; the term defaults to the current one. */
export function parseOverview(params: Params, today: string) {
  const term = one(params.term);
  const grade = Number(one(params.class));
  const size = Number(one(params.pageSize));
  const filters: ExamFilters = {
    status: pick(one(params.status), ["all", ...EXAM_STATUSES], "all"),
    type: pick(one(params.type), ["all", ...EXAM_TYPES], "all"),
    term:
      term === "all"
        ? "all"
        : term === "1"
          ? 1
          : term === "2"
            ? 2
            : (termOf(today) as 1 | 2),
    grade: Number.isInteger(grade) && grade >= 1 && grade <= 10 ? grade : null,
    q: text(one(params.q)),
    sort: pick(one(params.sort), SORTS, DEFAULT_FILTERS.sort),
    dir: pick(one(params.dir), ["asc", "desc"], DEFAULT_FILTERS.dir),
    page: Math.max(1, Number(one(params.page)) || 1),
    pageSize: PAGE_SIZES.find((n) => n === size) ?? DEFAULT_FILTERS.pageSize,
  };
  const trend = one(params.trend);
  return {
    filters,
    create: one(params.create) === "1",
    trend: (trend === "all" || WINGS.includes(trend as never)
      ? trend
      : "all") as TrendGroup,
  };
}

/** What the workspace reads from the URL. */
export function parseWorkspace(params: Params) {
  const entry = one(params.entry) ?? "";
  const [entrySection, ...rest] = entry.split(":");
  return {
    tab: pick(one(params.tab), TABS, "schedule") as Tab,
    grade: Number(one(params.class)) || null,
    section: text(one(params.section), 12),
    subject: text(one(params.subject), 40),
    student: text(one(params.student), 20),
    entry:
      entrySection && rest.length
        ? { sectionId: entrySection, subject: rest.join(":") }
        : null,
    card: text(one(params.card), 20),
    pending: one(params.pending) === "1",
  };
}

const query = (next: Record<string, string | null | undefined>) => {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(next)) if (v) qs.set(k, v);
  const s = qs.toString();
  return s ? `?${s}` : "";
};

/** A link to the overview with some parameters set. Empty values are dropped. */
export const overviewHref = (next: Record<string, string | null | undefined>) =>
  `/exams${query(next)}`;

export const examHref = (
  id: string,
  next: Record<string, string | null | undefined> = {},
) => `/exams/${id}${query(next)}`;
