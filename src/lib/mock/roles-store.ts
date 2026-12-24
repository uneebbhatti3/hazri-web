// The roles, accounts, invitations and audit log, kept in memory for the running server.
// The API replaces this; see docs/mock-contract-roles.md.
import {
  ALL_PERMISSIONS,
  DEFAULT_ROLE_PERMISSIONS,
  ROLES,
} from "../../config/permissions.ts";

import { peekSchool } from "./classes.ts";
import { now } from "./clock.ts";
import { rand } from "./random.ts";
import {
  INVITE_DAYS,
  LOCKED_ROLES,
  SYSTEM_SCOPE,
  type Account,
  type AuditAction,
  type AuditEvent,
  type InvitationInfo,
  type RoleInfo,
} from "./roles-shared.ts";
import { isActive } from "./staff-status.ts";

export const SELF_ID = "ac-01";
export const OWNER_NAME = "Imran Qureshi";

type Store = {
  version: 1;
  roles: Map<string, RoleInfo>;
  perms: Map<string, Set<string>>;
  accounts: Account[];
  invites: Map<string, InvitationInfo>;
  audit: AuditEvent[];
  seq: number;
};

const g = globalThis as {
  __hazriRoles?: Store;
  __hazriRolePerms?: Map<string, readonly string[]>;
};

const SYSTEM_TEXT: Record<string, [string, string]> = {
  owner: ["Owner", "Full access to everything, including roles and users."],
  principal: ["Principal", "Runs the school day to day, without fees."],
  teacher: ["Teacher", "Marks attendance and enters marks for their classes."],
  accountant: ["Accountant", "Collects and manages fees."],
  student: ["Student", "Sees their own timetable, attendance and results."],
  parent: [
    "Parent",
    "Sees the timetable, attendance and fees of their children.",
  ],
};

const FRONT_DESK = [
  "students.view",
  "students.create",
  "attendance.view",
  "fees.view",
  "fees.collect",
];

const iso = (date: string, time = "09:00") => `${date}T${time}:00+05:00`;
export const addDays = (date: string, days: number) =>
  new Date(Date.parse(`${date}T12:00:00Z`) + days * 86_400_000)
    .toISOString()
    .slice(0, 10);
export const daysBetween = (from: string, to: string) =>
  Math.floor(
    (Date.parse(`${to.slice(0, 10)}T12:00:00Z`) -
      Date.parse(`${from.slice(0, 10)}T12:00:00Z`)) /
      86_400_000,
  );

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ".")
    .replace(/^\.|\.$/g, "");

function sync(s: Store) {
  g.__hazriRolePerms = new Map([...s.perms].map(([id, set]) => [id, [...set]]));
}

function seedRoles() {
  const roles = new Map<string, RoleInfo>();
  const perms = new Map<string, Set<string>>();
  for (const id of ROLES) {
    const [name, description] = SYSTEM_TEXT[id]!;
    roles.set(id, {
      id,
      name,
      description,
      kind: "system",
      locked: LOCKED_ROLES.includes(id),
      scope: SYSTEM_SCOPE[id],
    });
    perms.set(id, new Set(DEFAULT_ROLE_PERMISSIONS[id]));
  }
  roles.set("front_desk", {
    id: "front_desk",
    name: "Front desk clerk",
    description: "Admits students and collects fees at the counter.",
    kind: "custom",
    locked: false,
    scope: "all",
  });
  perms.set("front_desk", new Set(FRONT_DESK));
  return { roles, perms };
}

function seedAccounts(): Account[] {
  const today = now().date;
  const out: Account[] = [];
  const add = (a: Partial<Account> & Pick<Account, "name" | "roleId">) => {
    const id = `ac-${String(out.length + 1).padStart(2, "0")}`;
    out.push({
      id,
      staffId: null,
      email: `${slug(a.name)}@example.com`,
      status: "active",
      invitedAt: iso(addDays(today, -200)),
      lastActive: iso(addDays(today, -1), "08:20"),
      deactivatedAt: null,
      deactivatedBy: null,
      ...a,
    });
  };
  // The owner is not a staff member.
  add({ name: OWNER_NAME, roleId: "owner", lastActive: iso(today, "08:05") });

  const staff = peekSchool().staff;
  let t = 0;
  for (const m of staff) {
    if (m.id === "o-01")
      add({ name: m.name, staffId: m.id, roleId: "principal" });
    else if (m.id === "a-01")
      add({ name: m.name, staffId: m.id, roleId: "accountant" });
    else if (m.id === "o-03")
      add({ name: m.name, staffId: m.id, roleId: "front_desk" });
    else if (m.id.startsWith("t-")) {
      t++;
      const r = rand(7, t);
      const base = { name: m.name, staffId: m.id, roleId: "teacher" };
      if (m.id === "t-19")
        add({
          ...base,
          status: "invited",
          invitedAt: iso(addDays(today, -12)),
          lastActive: null,
        });
      else if (m.id === "t-21")
        add({
          ...base,
          status: "deactivated",
          lastActive: iso(addDays(today, -40)),
          deactivatedAt: iso(addDays(today, -20)),
          deactivatedBy: "ac-01",
        });
      else if (m.id === "t-08")
        add({ ...base, lastActive: iso(addDays(today, -75), "10:10") });
      else if (r < 0.74)
        add({
          ...base,
          lastActive: iso(addDays(today, -Math.floor(rand(8, t) * 6)), "08:40"),
        });
      else if (r < 0.86)
        add({
          ...base,
          status: "invited",
          invitedAt: iso(addDays(today, -Math.floor(1 + rand(9, t) * 5))),
          lastActive: null,
        });
    }
  }
  // Emails are unique.
  const seen = new Set<string>();
  for (const a of out) {
    if (seen.has(a.email)) a.email = a.email.replace("@", `.${a.id}@`);
    seen.add(a.email);
  }
  return out;
}

function seedAudit(accounts: Account[]): AuditEvent[] {
  const today = now().date;
  const events: AuditEvent[] = [];
  const push = (
    e: Omit<
      AuditEvent,
      | "id"
      | "actorId"
      | "actorName"
      | "added"
      | "removed"
      | "fromRole"
      | "toRole"
      | "changes"
    > &
      Partial<AuditEvent>,
  ) =>
    events.push({
      id: `au-${events.length + 1}`,
      actorId: SELF_ID,
      actorName: OWNER_NAME,
      added: [],
      changes: [],
      removed: [],
      fromRole: null,
      toRole: null,
      ...e,
    });
  push({
    at: iso(addDays(today, -60), "11:30"),
    action: "role_created",
    targetType: "role",
    targetId: "front_desk",
    targetName: "Front desk clerk",
    added: FRONT_DESK,
  });
  const invited = accounts
    .filter((a) => a.staffId && a.status !== "deactivated")
    .slice(0, 6);
  invited.forEach((a, i) =>
    push({
      at: iso(addDays(today, -50 + i * 3), "10:15"),
      action: "user_invited",
      targetType: "account",
      targetId: a.id,
      targetName: a.name,
      toRole: a.roleId,
    }),
  );
  const gone = accounts.find((a) => a.status === "deactivated");
  if (gone)
    push({
      at: gone.deactivatedAt!,
      action: "user_deactivated",
      targetType: "account",
      targetId: gone.id,
      targetName: gone.name,
    });
  // Newest first.
  return events.sort((a, b) => b.at.localeCompare(a.at));
}

export function store(): Store {
  if (g.__hazriRoles?.version === 1) {
    // The owner is locked and holds every key, including ones added since this server started.
    const owner = g.__hazriRoles.perms.get("owner");
    if (owner && ALL_PERMISSIONS.some((k) => !owner.has(k))) {
      for (const k of ALL_PERMISSIONS) owner.add(k);
      sync(g.__hazriRoles);
    }
    return g.__hazriRoles;
  }
  const { roles, perms } = seedRoles();
  const accounts = seedAccounts();
  const s: Store = {
    version: 1,
    roles,
    perms,
    accounts,
    invites: new Map(),
    audit: seedAudit(accounts),
    seq: 100,
  };
  for (const a of accounts)
    if (a.status === "invited") s.invites.set(a.id, inviteFor(a));
  g.__hazriRoles = s;
  sync(s);
  return s;
}

/** A fresh invitation link, good for a week from the day the account was invited. */
export function inviteFor(a: Account, salt = 0): InvitationInfo {
  const token = `inv-${Math.floor(rand(11, salt, ...[...a.id].map((c) => c.charCodeAt(0))) * 1e9).toString(36)}`;
  return {
    token,
    expiresAt: iso(addDays(a.invitedAt.slice(0, 10), INVITE_DAYS)),
    link: `https://hazri.io/signup?invite=${token}`,
  };
}

export const nextId = (prefix: string) => `${prefix}-${++store().seq}`;

export function log(
  action: AuditAction,
  target: { type: "role" | "account" | "school"; id: string; name: string },
  extra: Partial<AuditEvent> = {},
  actorId = SELF_ID,
) {
  const s = store();
  const actor = s.accounts.find((a) => a.id === actorId);
  const clock = now();
  s.audit.unshift({
    id: nextId("au"),
    at: iso(clock.date, clock.time),
    actorId,
    actorName: actor?.name ?? OWNER_NAME,
    action,
    targetType: target.type,
    targetId: target.id,
    targetName: target.name,
    added: [],
    removed: [],
    fromRole: null,
    toRole: null,
    changes: [],
    ...extra,
  });
}

export const syncPermissions = () => sync(store());

export const activeOwners = () =>
  store().accounts.filter((a) => a.roleId === "owner" && a.status === "active");

/** Ending someone's employment turns their login off. Safe to call when they have none. */
export function deactivateByStaff(staffId: string, by = SELF_ID) {
  const s = store();
  const a = s.accounts.find(
    (x) => x.staffId === staffId && x.status !== "deactivated",
  );
  if (!a) return;
  if (a.roleId === "owner" && activeOwners().length <= 1) return;
  const clock = now();
  a.status = "deactivated";
  a.deactivatedAt = iso(clock.date, clock.time);
  a.deactivatedBy = by;
  s.invites.delete(a.id);
  log("user_deactivated", { type: "account", id: a.id, name: a.name }, {}, by);
}

export const hasLogin = (staffId: string) => {
  const a = store().accounts.find((x) => x.staffId === staffId);
  return a ? a.status : "none";
};

/** Accounts that are on but whose staff member has left. Should never exist. */
export const formerWithAccess = () =>
  store().accounts.filter(
    (a) => a.staffId && a.status !== "deactivated" && !isActive(a.staffId),
  );

/** A copy of the accounts, invitations and audit log; the returned function puts them back. Onboarding rolls back with it. */
export function snapshotRoles() {
  const s = store();
  const accounts = s.accounts.map((a) => ({ ...a }));
  const invites = new Map(s.invites);
  const audit = [...s.audit];
  const seq = s.seq;
  return () => {
    s.accounts = accounts;
    s.invites = invites;
    s.audit = audit;
    s.seq = seq;
  };
}
