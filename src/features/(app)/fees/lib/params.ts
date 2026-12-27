import {
  BUCKETS,
  CHALLAN_SORTS,
  CHALLAN_STATUSES,
  METHODS,
  PAGE_SIZES,
  RANGES,
  RECEIPT_SORTS,
  type ChallanFilters,
  type ReceiptFilters,
} from "@/lib/mock/fees-shared";

export type Params = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const pick = <T extends string>(
  v: string | undefined,
  allowed: readonly T[],
  fallback: T,
) => (allowed.includes(v as T) ? (v as T) : fallback);
const size = (v: string | undefined) =>
  PAGE_SIZES.find((n) => String(n) === v) ?? PAGE_SIZES[0];
const pageOf = (v: string | undefined) => Math.max(1, Number(v) || 1);
const text = (v: string | undefined, max = 80) => v?.slice(0, max) ?? "";
const isDay = (v: string | undefined) =>
  /^\d{4}-\d{2}-\d{2}$/.test(v ?? "") ? v! : "";

export const CHALLAN_DEFAULTS = {
  status: "all",
  bucket: "all",
  sort: "status",
  dir: "asc",
  page: "1",
  pageSize: "25",
} as const;
export const RECEIPT_DEFAULTS = {
  range: "today",
  method: "all",
  status: "all",
  sort: "number",
  dir: "desc",
  page: "1",
  pageSize: "25",
} as const;

/** What the Challans page reads from the URL. Unknown values fall back to the defaults. */
export function parseChallans(params: Params, currentMonth: string) {
  const month = one(params.month);
  const filters: ChallanFilters = {
    month:
      month === "all" || /^\d{4}-\d{2}$/.test(month ?? "")
        ? month!
        : currentMonth,
    section: text(one(params.section), 20),
    grade: text(one(params.class), 3),
    status: pick(one(params.status), ["all", ...CHALLAN_STATUSES], "all"),
    bucket: pick(one(params.bucket), ["all", ...BUCKETS], "all"),
    student: text(one(params.student), 20),
    q: text(one(params.q)),
    sort: pick(one(params.sort), CHALLAN_SORTS, "status"),
    dir: pick(one(params.dir), ["asc", "desc"], "asc"),
    page: pageOf(one(params.page)),
    pageSize: size(one(params.pageSize)),
  };
  return {
    filters,
    challan: one(params.challan) ?? null,
    collect: one(params.collect) === "1",
    generate: one(params.generate) === "1",
  };
}

/** What the Receipts page reads from the URL. */
export function parseReceipts(params: Params) {
  const filters: ReceiptFilters = {
    range: pick(one(params.range), RANGES, "today"),
    from: isDay(one(params.from)),
    to: isDay(one(params.to)),
    method: pick(one(params.method), ["all", ...METHODS], "all"),
    by: text(one(params.by), 20),
    status: pick(one(params.status), ["all", "valid", "voided"], "all"),
    student: text(one(params.student), 20),
    q: text(one(params.q)),
    sort: pick(one(params.sort), RECEIPT_SORTS, "number"),
    dir: pick(one(params.dir), ["asc", "desc"], "desc"),
    page: pageOf(one(params.page)),
    pageSize: size(one(params.pageSize)),
  };
  return {
    filters,
    receipt: one(params.receipt) ?? null,
    collect: one(params.collect) === "1",
    challan: one(params.challan) ?? null,
  };
}

function build(
  path: string,
  defaults: Record<string, string>,
  next: Record<string, string | null | undefined>,
) {
  const q = new URLSearchParams();
  for (const [key, value] of Object.entries(next)) {
    if (value && value !== defaults[key]) q.set(key, value);
  }
  const s = q.toString();
  return s ? `${path}?${s}` : path;
}

/** A /challans URL with the given params, leaving out the defaults. */
export const challansHref = (next: Record<string, string | null | undefined>) =>
  build("/challans", CHALLAN_DEFAULTS, next);

/** A /receipts URL with the given params, leaving out the defaults. */
export const receiptsHref = (next: Record<string, string | null | undefined>) =>
  build("/receipts", RECEIPT_DEFAULTS, next);
