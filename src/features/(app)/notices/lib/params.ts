import {
  CATEGORIES,
  DEFAULT_FILTERS,
  GROUPS,
  PAGE_SIZES,
  PRIORITIES,
  SORTS,
  STATUSES,
  type BoardFilters,
  type Filters,
} from "@/lib/mock/notices-shared";

export type Params = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const pick = <T extends string>(
  v: string | undefined,
  allowed: readonly T[],
  fallback: T,
): T => allowed.find((a) => a === v) ?? fallback;
const isDate = (v: string | undefined): v is string =>
  /^\d{4}-\d{2}-\d{2}$/.test(v ?? "");
const num = (v: string | undefined, fallback: number) =>
  Math.max(1, Math.floor(Number(v)) || fallback);

export function parseParams(params: Params) {
  const size = Number(one(params.pageSize));
  const pageSize =
    PAGE_SIZES.find((n) => n === size) ?? DEFAULT_FILTERS.pageSize;
  const filters: Filters = {
    q: one(params.q)?.slice(0, 80) ?? "",
    status: pick(one(params.status), ["", ...STATUSES], ""),
    category: pick(one(params.category), ["", ...CATEGORIES], ""),
    audience: pick(one(params.audience), ["", ...GROUPS], ""),
    priority: pick(one(params.priority), ["", ...PRIORITIES], ""),
    from: isDate(one(params.from)) ? one(params.from)! : "",
    to: isDate(one(params.to)) ? one(params.to)! : "",
    by: one(params.by) ?? "",
    sort: pick(one(params.sort), SORTS, "date"),
    dir: pick(one(params.dir), ["asc", "desc"], "desc"),
    page: num(one(params.page), 1),
    pageSize,
  };
  const board: BoardFilters = {
    q: filters.q,
    category: filters.category,
    unread: one(params.unread) === "1",
    archived: one(params.archived) === "1",
    page: filters.page,
    pageSize: 10,
  };
  return {
    notice: one(params.notice) ?? null,
    create: one(params.create) === "1",
    edit: one(params.edit) ?? null,
    dues: one(params.dues) ?? null,
    filters,
    board,
  };
}

/** A /notices URL with the given params. Empty values are left out. */
export function noticesHref(
  params: Record<string, string | number | boolean | undefined | null>,
) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === "" || v === false) continue;
    q.set(k, v === true ? "1" : String(v));
  }
  const text = q.toString();
  return text ? `/notices?${text}` : "/notices";
}

/** The filter params a list keeps while paging and sorting. */
export const listQuery = (f: Filters) => ({
  q: f.q,
  status: f.status,
  category: f.category,
  audience: f.audience,
  priority: f.priority,
  from: f.from,
  to: f.to,
  by: f.by,
  sort: f.sort === "date" ? "" : f.sort,
  dir: f.dir === "desc" ? "" : f.dir,
  pageSize: f.pageSize === DEFAULT_FILTERS.pageSize ? "" : f.pageSize,
});
