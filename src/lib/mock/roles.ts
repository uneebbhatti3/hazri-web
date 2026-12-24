// The Roles and permissions client. The API replaces this file; see docs/mock-contract-roles.md.
// Every change writes an audit event. Reads and writes wait about 300 ms in development.
import type { Permission } from "../../config/permissions.ts";

import { now } from "./clock.ts";
import {
  LOCKED_ROLES,
  REGISTRY,
  STALE_DAYS,
  INVITE_DAYS,
  defaultPermissions,
  entryOf,
  hasView,
  isClosed,
  isReserved,
  type Account,
  type AccountRow,
  type ActivityFilters,
  type Attention,
  type AuditEvent,
  type MatrixData,
  type MutationResult,
  type Paged,
  type PeopleFilters,
  type RoleDetail,
  type RoleInfo,
  type RoleRow,
  type Summary,
} from "./roles-shared.ts";
import {
  SELF_ID,
  activeOwners,
  daysBetween,
  formerWithAccess,
  inviteFor,
  log,
  store,
  syncPermissions,
} from "./roles-store.ts";
import { getStaffOptions } from "./staff.ts";
import { isActive } from "./staff-status.ts";

export * from "./roles-shared.ts";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const dev = process.env.NODE_ENV === "development";
/** Development only: wait, and MOCK_SCENARIO=error|empty|loading. */
async function read<T>(empty: T, real: () => T): Promise<T> {
  const scenario = dev ? process.env.MOCK_SCENARIO : undefined;
  if (dev) await sleep(scenario === "loading" ? 30_000 : 300);
  if (scenario === "error") throw new Error("Simulated error");
  return scenario === "empty" ? empty : real();
}
const delay = () => sleep(dev ? 300 : 0);
const fail = (error: string, detail?: string): MutationResult => ({
  ok: false,
  error,
  detail,
});
const ok = (id: string): MutationResult => ({ ok: true, id });
const stamp = () => {
  const c = now();
  return `${c.date}T${c.time}:00+05:00`;
};

const peopleOf = (roleId: string) =>
  store().accounts.filter((a) => a.roleId === roleId).length;
const nameOfRole = (id: string) => store().roles.get(id)?.name ?? id;
const grantedOf = (id: string) =>
  [...(store().perms.get(id) ?? [])] as Permission[];
const sameSet = (a: Iterable<string>, b: Iterable<string>) => {
  const x = new Set(a);
  const y = new Set(b);
  return x.size === y.size && [...x].every((k) => y.has(k));
};
const isModified = (id: string) => {
  const d = defaultPermissions(id);
  return d !== null && !sameSet(d, grantedOf(id));
};
const order = (keys: Iterable<string>): Permission[] => {
  const set = new Set(keys);
  return REGISTRY.map((e) => e.key).filter((k) => set.has(k));
};

// ---------------------------------------------------------------------------
// Reads
// ---------------------------------------------------------------------------

const roleRow = (r: RoleInfo): RoleRow => ({
  ...r,
  people: peopleOf(r.id),
  granted: grantedOf(r.id).length,
  total: REGISTRY.length,
  modified: isModified(r.id),
});

export const listRoles = () =>
  read<RoleRow[]>([], () => [...store().roles.values()].map(roleRow));

export const getRoleDetail = (id: string) =>
  read<RoleDetail | null>(null, () => {
    const role = store().roles.get(id);
    if (!role) return null;
    const defaults = defaultPermissions(id);
    return {
      role,
      granted: order(grantedOf(id)),
      defaults: defaults ? order(defaults) : null,
      modified: isModified(id),
      people: peopleOf(id),
    };
  });

export const getMatrix = () =>
  read<MatrixData>({ roles: [], granted: {} }, () => {
    const roles = [...store().roles.values()];
    return {
      // Active people only: who really holds the access today.
      roles: roles.map((r) => ({
        ...r,
        people: store().accounts.filter(
          (a) => a.roleId === r.id && a.status === "active",
        ).length,
      })),
      granted: Object.fromEntries(
        roles.map((r) => [r.id, order(grantedOf(r.id))]),
      ),
    };
  });

const rowOf = (a: Account): AccountRow => {
  const today = now().date;
  return {
    ...a,
    roleName: nameOfRole(a.roleId),
    expired:
      a.status === "invited" && daysBetween(a.invitedAt, today) > INVITE_DAYS,
    stale:
      a.status === "active" &&
      a.lastActive !== null &&
      daysBetween(a.lastActive, today) > STALE_DAYS,
    self: a.id === SELF_ID,
  };
};

export const getSummary = () =>
  read<Summary>(
    {
      roles: { system: 0, custom: 0 },
      people: 0,
      pendingInvitations: 0,
      owners: 0,
    },
    () => {
      const s = store();
      const roles = [...s.roles.values()];
      return {
        roles: {
          system: roles.filter((r) => r.kind === "system").length,
          custom: roles.filter((r) => r.kind === "custom").length,
        },
        people: s.accounts.filter((a) => a.status === "active").length,
        pendingInvitations: s.accounts.filter((a) => a.status === "invited")
          .length,
        owners: activeOwners().length,
      };
    },
  );

export const getAttention = () =>
  read<Attention[]>([], () => {
    const rows = store().accounts.map(rowOf);
    const out: Attention[] = [];
    if (activeOwners().length === 1)
      out.push({
        key: "singleOwner",
        count: 1,
        href: "/roles?view=people&role=owner",
      });
    const stale = rows.filter((r) => r.stale).length;
    if (stale)
      out.push({
        key: "stale",
        count: stale,
        href: "/roles?view=people&flag=stale",
      });
    const expired = rows.filter((r) => r.expired).length;
    if (expired)
      out.push({
        key: "expiredInvitations",
        count: expired,
        href: "/roles?view=people&flag=expired",
      });
    const former = formerWithAccess().length;
    if (former)
      out.push({
        key: "formerWithAccess",
        count: former,
        href: "/roles?view=people",
      });
    return out;
  });

function filterAccounts(f: PeopleFilters): AccountRow[] {
  const q = f.q.trim().toLowerCase();
  const rows = store()
    .accounts.map(rowOf)
    .filter(
      (r) =>
        (!q ||
          r.name.toLowerCase().includes(q) ||
          r.email.toLowerCase().includes(q)) &&
        (!f.role || r.roleId === f.role) &&
        (!f.status || r.status === f.status) &&
        (!f.staff || r.staffId === f.staff) &&
        (f.flag === "" ||
          (f.flag === "stale" && r.stale) ||
          (f.flag === "expired" && r.expired)),
    );
  const dir = f.dir === "asc" ? 1 : -1;
  const key = (r: AccountRow) =>
    f.sort === "role"
      ? r.roleName
      : f.sort === "status"
        ? r.status
        : f.sort === "active"
          ? (r.lastActive ?? "")
          : r.name;
  return rows.sort(
    (a, b) =>
      key(a).localeCompare(key(b)) * dir || a.name.localeCompare(b.name),
  );
}

export const listAccounts = (f: PeopleFilters) =>
  read<Paged<AccountRow>>(
    { rows: [], total: 0, page: 1, pageSize: f.pageSize },
    () => {
      const all = filterAccounts(f);
      const pages = Math.max(1, Math.ceil(all.length / f.pageSize));
      const page = Math.min(f.page, pages);
      return {
        rows: all.slice((page - 1) * f.pageSize, page * f.pageSize),
        total: all.length,
        page,
        pageSize: f.pageSize,
      };
    },
  );

export const exportAccounts = (f: PeopleFilters) =>
  read<AccountRow[]>([], () => filterAccounts(f));

export const getAccount = (id: string) =>
  read<AccountRow | null>(null, () => {
    const a = store().accounts.find((x) => x.id === id);
    return a ? rowOf(a) : null;
  });

/** Active people with each permission, per role: "who can do this?". */
export const getInvitations = () =>
  read(
    [] as {
      accountId: string;
      name: string;
      expiresAt: string;
      link: string;
    }[],
    () =>
      [...store().invites].map(([accountId, i]) => ({
        accountId,
        name: store().accounts.find((a) => a.id === accountId)?.name ?? "",
        expiresAt: i.expiresAt,
        link: i.link,
      })),
  );

export const getInvitationFor = (accountId: string) =>
  read(
    null as { token: string; expiresAt: string; link: string } | null,
    () => store().invites.get(accountId) ?? null,
  );

/** Staff who are active and do not have an account yet. */
export async function getInvitableStaff() {
  const have = new Set(store().accounts.map((a) => a.staffId));
  const staff = await getStaffOptions();
  return staff
    .filter((p) => isActive(p.id) && !have.has(p.id))
    .map((p) => ({ id: p.id, name: p.name, designation: p.designation }));
}

export const listAudit = (f: ActivityFilters) =>
  read<Paged<AuditEvent>>(
    { rows: [], total: 0, page: 1, pageSize: f.pageSize },
    () => {
      const all = filterAudit(f);
      const pages = Math.max(1, Math.ceil(all.length / f.pageSize));
      const page = Math.min(f.page, pages);
      return {
        rows: all.slice((page - 1) * f.pageSize, page * f.pageSize),
        total: all.length,
        page,
        pageSize: f.pageSize,
      };
    },
  );

const filterAudit = (f: ActivityFilters) =>
  store().audit.filter(
    (e) =>
      (f.module !== "school" || e.targetType === "school") &&
      (!f.type || e.action === f.type) &&
      (!f.actor || e.actorId === f.actor) &&
      (!f.from || e.at.slice(0, 10) >= f.from) &&
      (!f.to || e.at.slice(0, 10) <= f.to),
  );

export const exportAudit = (f: ActivityFilters) =>
  read<AuditEvent[]>([], () => filterAudit(f));

export const getAuditActors = () =>
  read([] as { id: string; name: string }[], () => {
    const seen = new Map<string, string>();
    for (const e of store().audit) seen.set(e.actorId, e.actorName);
    return [...seen].map(([id, name]) => ({ id, name }));
  });

/** What a person on this role can see: login status for the Staff profile. */
export const getLoginStatus = (staffId: string) => {
  const a = store().accounts.find((x) => x.staffId === staffId);
  return a
    ? { status: a.status, accountId: a.id }
    : { status: "none" as const, accountId: null };
};

// ---------------------------------------------------------------------------
// Roles: changes
// ---------------------------------------------------------------------------

const cleanName = (n: string) => n.trim().replace(/\s+/g, " ");
const nameTaken = (name: string, except?: string) =>
  [...store().roles.values()].some(
    (r) => r.id !== except && r.name.toLowerCase() === name.toLowerCase(),
  );
const roleId = (name: string) => {
  const base =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_|_$/g, "") || "role";
  let id = base;
  for (let n = 2; store().roles.has(id); n++) id = `${base}_${n}`;
  return id;
};

export async function createRole(input: {
  name: string;
  description: string;
  from: string;
}): Promise<MutationResult> {
  await delay();
  const s = store();
  const name = cleanName(input.name);
  if (!name || name.length > 60) return fail("invalid");
  if (nameTaken(name)) return fail("nameTaken");
  let start: Permission[] = [];
  if (input.from !== "blank") {
    if (!s.roles.has(input.from)) return fail("notFound");
    // Reserved access keys are never copied.
    start = grantedOf(input.from).filter((k) => !isReserved(k));
  }
  const id = roleId(name);
  s.roles.set(id, {
    id,
    name,
    description: input.description.trim(),
    kind: "custom",
    locked: false,
    scope: "all",
  });
  s.perms.set(id, new Set(start));
  syncPermissions();
  log("role_created", { type: "role", id, name }, { added: order(start) });
  return ok(id);
}

export async function updateRole(
  id: string,
  input: { name: string; description: string },
): Promise<MutationResult> {
  await delay();
  const s = store();
  const role = s.roles.get(id);
  if (!role) return fail("notFound");
  if (role.kind === "system") return fail("systemRole");
  const name = cleanName(input.name);
  if (!name || name.length > 60) return fail("invalid");
  if (nameTaken(name, id)) return fail("nameTaken");
  const before = role.name;
  role.name = name;
  role.description = input.description.trim();
  if (before !== name)
    log(
      "role_renamed",
      { type: "role", id, name },
      { fromRole: before, toRole: name },
    );
  return ok(id);
}

export async function duplicateRole(id: string): Promise<MutationResult> {
  await delay();
  const s = store();
  const source = s.roles.get(id);
  if (!source) return fail("notFound");
  let name = `Copy of ${source.name}`;
  for (let n = 2; nameTaken(name); n++) name = `Copy of ${source.name} ${n}`;
  const newId = roleId(name);
  const start = grantedOf(id).filter((k) => !isReserved(k));
  s.roles.set(newId, {
    id: newId,
    name,
    description: source.description,
    kind: "custom",
    locked: false,
    scope: "all",
  });
  s.perms.set(newId, new Set(start));
  syncPermissions();
  log(
    "role_duplicated",
    { type: "role", id: newId, name },
    { added: order(start), fromRole: source.name },
  );
  return ok(newId);
}

export async function deleteRole(id: string): Promise<MutationResult> {
  await delay();
  const s = store();
  const role = s.roles.get(id);
  if (!role) return fail("notFound");
  if (role.kind === "system") return fail("systemRole");
  if (peopleOf(id) > 0) return fail("roleInUse", String(peopleOf(id)));
  const removed = order(grantedOf(id));
  s.roles.delete(id);
  s.perms.delete(id);
  syncPermissions();
  log("role_deleted", { type: "role", id, name: role.name }, { removed });
  return ok(id);
}

export async function saveRolePermissions(
  id: string,
  next: string[],
  confirmSensitive: boolean,
): Promise<MutationResult> {
  await delay();
  const s = store();
  const role = s.roles.get(id);
  if (!role) return fail("notFound");
  if (role.id === "owner") return fail("ownerLocked");
  if (LOCKED_ROLES.includes(id)) return fail("lockedRole");
  const wanted = new Set<string>(next);
  for (const k of wanted) {
    if (!entryOf(k)) return fail("invalid");
    if (isReserved(k)) return fail("reserved", k);
  }
  if (!hasView(wanted)) return fail("needsView");
  if (!isClosed(wanted)) return fail("dependency");
  const before = new Set<string>(grantedOf(id));
  const added = order([...wanted].filter((k) => !before.has(k)));
  const removed = order([...before].filter((k) => !wanted.has(k)));
  if (added.length === 0 && removed.length === 0) return ok(id);
  if (!confirmSensitive && added.some((k) => entryOf(k)?.sensitive))
    return fail("needsConfirm");
  s.perms.set(id, wanted);
  syncPermissions();
  log(
    "role_permissions_changed",
    { type: "role", id, name: role.name },
    { added, removed },
  );
  return ok(id);
}

export async function resetRole(id: string): Promise<MutationResult> {
  await delay();
  const s = store();
  const role = s.roles.get(id);
  if (!role) return fail("notFound");
  if (role.id === "owner") return fail("ownerLocked");
  if (LOCKED_ROLES.includes(id)) return fail("lockedRole");
  const defaults = defaultPermissions(id);
  if (!defaults) return fail("customRole");
  const before = new Set(grantedOf(id));
  const added = order(defaults.filter((k) => !before.has(k)));
  const removed = order(
    [...before].filter((k) => !(defaults as readonly string[]).includes(k)),
  );
  s.perms.set(id, new Set(defaults));
  syncPermissions();
  log("role_reset", { type: "role", id, name: role.name }, { added, removed });
  return ok(id);
}

// ---------------------------------------------------------------------------
// People: changes
// ---------------------------------------------------------------------------

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function inviteUser(input: {
  staffId: string | null;
  name: string;
  email: string;
  roleId: string;
  acknowledgeOwner: boolean;
}): Promise<MutationResult> {
  await delay();
  const s = store();
  const email = input.email.trim().toLowerCase();
  if (!EMAIL.test(email)) return fail("invalid", "email");
  if (!s.roles.has(input.roleId)) return fail("notFound");
  if (input.roleId === "owner" && !input.acknowledgeOwner)
    return fail("needsAck");
  if (s.accounts.some((a) => a.email.toLowerCase() === email))
    return fail("emailTaken");
  let name = cleanName(input.name);
  if (input.staffId) {
    if (s.accounts.some((a) => a.staffId === input.staffId))
      return fail("alreadyHasAccount");
    const staff = (await getStaffOptions()).find((p) => p.id === input.staffId);
    if (!staff || !isActive(input.staffId)) return fail("staffNotActive");
    name = staff.name;
  }
  if (!name || name.length > 80) return fail("invalid", "name");
  const id = `ac-${String(s.accounts.length + 1).padStart(2, "0")}-${++s.seq}`;
  const account: Account = {
    id,
    staffId: input.staffId,
    name,
    email,
    roleId: input.roleId,
    status: "invited",
    invitedAt: stamp(),
    lastActive: null,
    deactivatedAt: null,
    deactivatedBy: null,
  };
  s.accounts.push(account);
  const invitation = inviteFor(account);
  s.invites.set(id, invitation);
  log(
    "user_invited",
    { type: "account", id, name },
    { toRole: nameOfRole(input.roleId) },
  );
  return { ok: true, id, invitation };
}

export async function resendInvitation(
  accountId: string,
): Promise<MutationResult> {
  await delay();
  const s = store();
  const a = s.accounts.find((x) => x.id === accountId);
  if (!a) return fail("notFound");
  if (a.status !== "invited") return fail("notInvited");
  a.invitedAt = stamp();
  const invitation = inviteFor(a, ++s.seq);
  s.invites.set(a.id, invitation);
  log("invitation_renewed", { type: "account", id: a.id, name: a.name });
  return { ok: true, id: a.id, invitation };
}

const lastOwnerLeaving = (a: Account) =>
  a.roleId === "owner" && a.status === "active" && activeOwners().length <= 1;

export async function changeRole(
  accountId: string,
  toRoleId: string,
  acknowledgeOwner: boolean,
): Promise<MutationResult> {
  await delay();
  const s = store();
  const a = s.accounts.find((x) => x.id === accountId);
  if (!a) return fail("notFound");
  if (!s.roles.has(toRoleId)) return fail("notFound");
  if (a.status === "deactivated") return fail("deactivated");
  if (a.roleId === toRoleId) return fail("sameRole");
  if (lastOwnerLeaving(a)) return fail("lastOwner");
  if (toRoleId === "owner" && !acknowledgeOwner) return fail("needsAck");
  const from = nameOfRole(a.roleId);
  a.roleId = toRoleId;
  log(
    "user_role_changed",
    { type: "account", id: a.id, name: a.name },
    { fromRole: from, toRole: nameOfRole(toRoleId) },
  );
  return ok(a.id);
}

export async function deactivateAccount(
  accountId: string,
): Promise<MutationResult> {
  await delay();
  const s = store();
  const a = s.accounts.find((x) => x.id === accountId);
  if (!a) return fail("notFound");
  if (a.status === "deactivated") return fail("alreadyDeactivated");
  if (lastOwnerLeaving(a)) return fail("lastOwner");
  a.status = "deactivated";
  a.deactivatedAt = stamp();
  a.deactivatedBy = SELF_ID;
  s.invites.delete(a.id);
  log("user_deactivated", { type: "account", id: a.id, name: a.name });
  return ok(a.id);
}

export async function reactivateAccount(
  accountId: string,
): Promise<MutationResult> {
  await delay();
  const s = store();
  const a = s.accounts.find((x) => x.id === accountId);
  if (!a) return fail("notFound");
  if (a.status !== "deactivated") return fail("notDeactivated");
  if (a.staffId && !isActive(a.staffId)) return fail("staffEnded");
  a.deactivatedAt = null;
  a.deactivatedBy = null;
  if (a.lastActive) a.status = "active";
  else {
    a.status = "invited";
    a.invitedAt = stamp();
    s.invites.set(a.id, inviteFor(a, ++s.seq));
  }
  log("user_reactivated", { type: "account", id: a.id, name: a.name });
  return ok(a.id);
}
