// Types, the permission registry and pure helpers for Roles and permissions.
// The browser imports this file, so it holds no store and no server code.
// Imports carry ".ts" because node:test runs this file directly.
import {
  ALL_PERMISSIONS,
  DEFAULT_ROLE_PERMISSIONS,
  RESERVED_PERMISSIONS,
  ROLES,
  type Permission,
  type Role as SystemRoleId,
} from "../../config/permissions.ts";
import { APP_ROUTES, canOpen } from "../../config/routes.ts";

export { ROLES, RESERVED_PERMISSIONS };
export type { Permission, SystemRoleId };

// ---------------------------------------------------------------------------
// Registry
// ---------------------------------------------------------------------------

/** In the order of the navigation. */
export const MODULES = [
  "classes",
  "timetable",
  "students",
  "attendance",
  "fees",
  "exams",
  "staff",
  "notices",
  "school",
  "access",
] as const;
export type PermissionModule = (typeof MODULES)[number];

export type PermissionEntry = {
  key: Permission;
  module: PermissionModule;
  sensitive: boolean;
  reserved: boolean;
  requires: readonly Permission[];
};

const moduleOf = (key: Permission): PermissionModule => {
  const prefix = key.split(".")[0]!;
  if (prefix === "sections") return "classes";
  if (prefix === "roles" || prefix === "users" || prefix === "audit")
    return "access";
  return prefix as PermissionModule;
};

/** Granting these needs an explicit confirmation. */
export const SENSITIVE: ReadonlySet<Permission> = new Set<Permission>([
  "students.view_sensitive",
  "students.withdraw",
  "attendance.edit_past",
  "fees.adjust",
  "fees.cancel_challan",
  "fees.void_receipt",
  "fees.view_staff_breakdown",
  "exams.correct_marks",
  "exams.unpublish",
  "staff.manage",
  "staff.view_salary",
  "notices.target_by_dues",
  "notices.view_read_status",
  "notices.export_recipients",
  "school.view_registration",
  "school.update_registration",
  "school.view_bank",
  "school.update_bank",
]);

/** The view permission of each module. Everything else in the module needs it. */
const VIEW_OF: Partial<Record<PermissionModule, Permission>> = {
  classes: "classes.view",
  timetable: "timetable.view",
  students: "students.view",
  attendance: "attendance.view",
  fees: "fees.view",
  exams: "exams.view",
  staff: "staff.view",
  notices: "notices.view",
  school: "school.view",
};
/** Permissions that do not need their module's view permission. */
const STANDALONE: ReadonlySet<Permission> = new Set<Permission>([
  "exams.view_own_result",
]);
const EXTRA_REQUIRES: Partial<Record<Permission, readonly Permission[]>> = {
  "attendance.edit_past": ["attendance.mark"],
  "roles.manage": ["roles.view"],
  "users.manage": ["users.view"],
  "school.update_registration": ["school.view_registration"],
  "school.update_bank": ["school.view_bank"],
};

function requiresOf(key: Permission): readonly Permission[] {
  const out = new Set<Permission>(EXTRA_REQUIRES[key] ?? []);
  const view = VIEW_OF[moduleOf(key)];
  if (view && view !== key && !STANDALONE.has(key)) out.add(view);
  return [...out];
}

export const REGISTRY: readonly PermissionEntry[] = [...ALL_PERMISSIONS]
  .map((key, i) => ({ key, i }))
  .sort(
    (a, b) =>
      MODULES.indexOf(moduleOf(a.key)) - MODULES.indexOf(moduleOf(b.key)) ||
      a.i - b.i,
  )
  .map(({ key }) => ({
    key,
    module: moduleOf(key),
    sensitive: SENSITIVE.has(key),
    reserved: (RESERVED_PERMISSIONS as readonly string[]).includes(key),
    requires: requiresOf(key),
  }));

const BY_KEY = new Map<string, PermissionEntry>(
  REGISTRY.map((e) => [e.key, e]),
);
export const entryOf = (key: string) => BY_KEY.get(key);
export const isReserved = (key: string) => entryOf(key)?.reserved === true;
/** Key in the "Roles.permissions" messages (message keys cannot hold dots). */
export const messageKey = (key: string) => key.replace(".", "_");

/** Adding a permission also adds what it requires. */
export function withRequired(
  granted: Iterable<string>,
  add: Permission,
): { next: Set<string>; also: Permission[] } {
  const next = new Set(granted);
  const also: Permission[] = [];
  const visit = (k: Permission) => {
    if (next.has(k)) return;
    next.add(k);
    if (k !== add) also.push(k);
    for (const r of entryOf(k)?.requires ?? []) visit(r);
  };
  visit(add);
  return { next, also };
}

/** Removing a permission also removes everything that needs it. */
export function withoutDependents(
  granted: Iterable<string>,
  remove: Permission,
): { next: Set<string>; also: Permission[] } {
  const next = new Set(granted);
  const also: Permission[] = [];
  const visit = (k: Permission) => {
    if (!next.delete(k)) return;
    if (k !== remove) also.push(k);
    for (const e of REGISTRY) if (e.requires.includes(k)) visit(e.key);
  };
  visit(remove);
  return { next, also };
}

/** True when every granted permission has its requirements granted too. */
export const isClosed = (granted: Iterable<string>) => {
  const set = new Set(granted);
  return [...set].every((k) =>
    (entryOf(k)?.requires ?? []).every((r) => set.has(r)),
  );
};

export const hasView = (granted: Iterable<string>) => {
  const set = new Set(granted);
  return (
    Object.values(VIEW_OF).some((v) => v && set.has(v)) ||
    set.has("exams.view_own_result")
  );
};

// ---------------------------------------------------------------------------
// Roles
// ---------------------------------------------------------------------------

export const DATA_SCOPES = ["all", "sections", "children", "self"] as const;
export type DataScope = (typeof DATA_SCOPES)[number];

export type RoleKind = "system" | "custom";
export type RoleInfo = {
  id: string;
  name: string;
  description: string;
  kind: RoleKind;
  /** Owner, Student and Parent cannot be edited. */
  locked: boolean;
  scope: DataScope;
};

export const SYSTEM_SCOPE: Record<SystemRoleId, DataScope> = {
  owner: "all",
  principal: "all",
  teacher: "sections",
  accountant: "all",
  student: "self",
  parent: "children",
};
export const LOCKED_ROLES: readonly string[] = ["owner", "student", "parent"];

export const defaultPermissions = (id: string): readonly Permission[] | null =>
  DEFAULT_ROLE_PERMISSIONS[id as SystemRoleId] ?? null;

export type RoleRow = RoleInfo & {
  people: number;
  granted: number;
  total: number;
  modified: boolean;
};

export type RoleDetail = {
  role: RoleInfo;
  granted: Permission[];
  /** Null for a custom role. */
  defaults: Permission[] | null;
  modified: boolean;
  people: number;
};

export type MatrixData = {
  roles: (RoleInfo & { people: number })[];
  granted: Record<string, Permission[]>;
};

// ---------------------------------------------------------------------------
// Effective access
// ---------------------------------------------------------------------------

export type PageAccess = { href: string; label: string; allowed: boolean };

/** The pages a set of permissions opens. Pure, so the sheet shows it live as toggles change. */
export function effectiveAccess(granted: Iterable<string>): PageAccess[] {
  const set = new Set(granted);
  return APP_ROUTES.map((r) => ({
    href: r.href,
    label: r.label,
    allowed: canOpen(r, set),
  }));
}

// ---------------------------------------------------------------------------
// Accounts, invitations and the audit log
// ---------------------------------------------------------------------------

export const ACCOUNT_STATUSES = ["invited", "active", "deactivated"] as const;
export type AccountStatus = (typeof ACCOUNT_STATUSES)[number];

export type Account = {
  id: string;
  staffId: string | null;
  name: string;
  email: string;
  roleId: string;
  status: AccountStatus;
  /** ISO date-time. */
  invitedAt: string;
  lastActive: string | null;
  deactivatedAt: string | null;
  deactivatedBy: string | null;
};

export type AccountRow = Account & {
  roleName: string;
  /** Invited more than a week ago and still waiting. */
  expired: boolean;
  /** Not used for more than 60 days. */
  stale: boolean;
  self: boolean;
};

export type InvitationInfo = {
  token: string;
  expiresAt: string;
  link: string;
};

export const INVITE_DAYS = 7;
export const STALE_DAYS = 60;

export const AUDIT_ACTIONS = [
  "role_created",
  "role_renamed",
  "role_duplicated",
  "role_deleted",
  "role_permissions_changed",
  "role_reset",
  "user_invited",
  "invitation_renewed",
  "user_role_changed",
  "user_deactivated",
  "user_reactivated",
  "school_updated",
  "school_setup",
] as const;
export type AuditAction = (typeof AUDIT_ACTIONS)[number];

export type AuditEvent = {
  id: string;
  at: string;
  actorId: string;
  actorName: string;
  action: AuditAction;
  targetType: "role" | "account" | "school";
  targetId: string;
  targetName: string;
  /** Permission keys, for a permission change. */
  added: string[];
  removed: string[];
  /** Role names, for a change of role. */
  fromRole: string | null;
  toRole: string | null;
  /** Field changes, for a school profile change. Sensitive values are already masked. */
  changes: { field: string; before: string; after: string }[];
};

export type Summary = {
  roles: { system: number; custom: number };
  people: number;
  pendingInvitations: number;
  owners: number;
};

export type AttentionKey =
  "singleOwner" | "stale" | "expiredInvitations" | "formerWithAccess";
export type Attention = { key: AttentionKey; count: number; href: string };

export const PEOPLE_SORTS = ["name", "role", "status", "active"] as const;
export type PeopleSort = (typeof PEOPLE_SORTS)[number];
export type PeopleFilters = {
  q: string;
  role: string;
  status: "" | AccountStatus;
  /** "stale" or "expired", from the attention panel. */
  flag: "" | "stale" | "expired";
  staff: string;
  sort: PeopleSort;
  dir: "asc" | "desc";
  page: number;
  pageSize: number;
};
export const PAGE_SIZES = [10, 25, 50] as const;

export type ActivityFilters = {
  /** "school" shows only school profile changes. */
  module: "" | "school";
  type: "" | AuditAction;
  actor: string;
  from: string;
  to: string;
  page: number;
  pageSize: number;
};

export type Paged<T> = {
  rows: T[];
  total: number;
  page: number;
  pageSize: number;
};

export type MutationResult =
  | { ok: true; id: string; invitation?: InvitationInfo }
  | { ok: false; error: string; detail?: string };

export const VIEWS = ["roles", "matrix", "people", "activity"] as const;
export type View = (typeof VIEWS)[number];
