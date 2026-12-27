import {
  ACCOUNT_STATUSES,
  AUDIT_ACTIONS,
  MODULES,
  PAGE_SIZES,
  PEOPLE_SORTS,
  VIEWS,
  type ActivityFilters,
  type PeopleFilters,
  type PermissionModule,
  type View,
} from "@/lib/mock/roles-shared";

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

export type MatrixFilters = {
  module: "all" | PermissionModule;
  sensitive: boolean;
  differ: boolean;
  mq: string;
};

export function parseParams(params: Params) {
  const size = Number(one(params.pageSize));
  const pageSize = PAGE_SIZES.find((n) => n === size) ?? 10;
  const people: PeopleFilters = {
    q: one(params.q)?.slice(0, 80) ?? "",
    role: one(params.roleFilter) ?? "",
    status: pick(one(params.status), ["", ...ACCOUNT_STATUSES], ""),
    flag: pick(one(params.flag), ["", "stale", "expired"], ""),
    staff: one(params.staff) ?? "",
    sort: pick(one(params.sort), PEOPLE_SORTS, "name"),
    dir: pick(one(params.dir), ["asc", "desc"], "asc"),
    page: num(one(params.page), 1),
    pageSize,
  };
  const activity: ActivityFilters = {
    module: one(params.module) === "school" ? "school" : "",
    type: pick(one(params.type), ["", ...AUDIT_ACTIONS], ""),
    actor: one(params.actor) ?? "",
    from: isDate(one(params.from)) ? one(params.from)! : "",
    to: isDate(one(params.to)) ? one(params.to)! : "",
    page: num(one(params.page), 1),
    pageSize,
  };
  const matrix: MatrixFilters = {
    module: pick(one(params.module), ["all", ...MODULES], "all"),
    sensitive: one(params.sensitive) === "1",
    differ: one(params.differ) === "1",
    mq: one(params.mq)?.slice(0, 60) ?? "",
  };
  return {
    view: pick<View>(one(params.view), VIEWS, "roles"),
    roleId: one(params.role) ?? null,
    permission: one(params.perm) ?? null,
    invite: one(params.invite) === "1",
    people,
    activity,
    matrix,
  };
}

/** A /roles URL with the given params. Empty values are left out. */
export function rolesHref(
  params: Record<string, string | number | boolean | undefined | null>,
) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === "" || v === false) continue;
    q.set(k, v === true ? "1" : String(v));
  }
  const text = q.toString();
  return text ? `/roles?${text}` : "/roles";
}

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
