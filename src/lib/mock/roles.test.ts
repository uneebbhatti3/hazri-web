import assert from "node:assert/strict";
import { test } from "node:test";

import {
  ALL_PERMISSIONS,
  can,
  DEFAULT_ROLE_PERMISSIONS,
} from "../../config/permissions.ts";

import * as db from "./roles.ts";
import { activeOwners, formerWithAccess, store } from "./roles-store.ts";
import {
  REGISTRY,
  entryOf,
  isClosed,
  withRequired,
  withoutDependents,
} from "./roles-shared.ts";
import { endEmployment } from "./staff.ts";

const NEW_KEYS = [
  "staff.view_salary",
  "roles.view",
  "roles.manage",
  "users.view",
  "users.manage",
  "audit.view",
];
// The Notices task adds these. The principal holds all but the dues key, which needs Fees access.
const NOTICE_KEYS = [
  "notices.create",
  "notices.update",
  "notices.publish",
  "notices.delete",
  "notices.view_read_status",
  "notices.export_recipients",
];
const DUES_KEY = "notices.target_by_dues";
// The School profile module: the principal reads it and its registration details; the rest is the owner's.
const SCHOOL_READ = ["school.view", "school.view_registration"];
const SCHOOL_OWNER = [
  "school.update",
  "school.update_registration",
  "school.view_bank",
  "school.update_bank",
  "school.setup",
];
const OLD_KEYS = ALL_PERMISSIONS.filter(
  (k) =>
    !NEW_KEYS.includes(k) &&
    !NOTICE_KEYS.includes(k) &&
    k !== DUES_KEY &&
    !k.startsWith("school."),
);
// What the app held before roles became data.
const BEFORE: Record<string, string[]> = {
  owner: [...ALL_PERMISSIONS],
  principal: [
    ...OLD_KEYS.filter(
      (p) => !p.startsWith("fees.") && p !== "exams.unpublish",
    ),
    ...NOTICE_KEYS,
    ...SCHOOL_READ,
  ],
  teacher: DEFAULT_ROLE_PERMISSIONS.teacher as string[],
  accountant: DEFAULT_ROLE_PERMISSIONS.accountant as string[],
  student: DEFAULT_ROLE_PERMISSIONS.student as string[],
  parent: DEFAULT_ROLE_PERMISSIONS.parent as string[],
};
const OWNER_ONLY = [...NEW_KEYS, DUES_KEY, ...SCHOOL_OWNER];

test("baseline: every role resolves to what the app used before, apart from owner-only keys", async () => {
  for (const [id, before] of Object.entries(BEFORE)) {
    const now = (await db.getRoleDetail(id))!.granted.filter(
      (k) => id === "owner" || !OWNER_ONLY.includes(k),
    );
    assert.deepEqual(new Set(now), new Set(before), id);
    for (const k of ALL_PERMISSIONS) {
      if (id === "owner" || !OWNER_ONLY.includes(k))
        assert.equal(can(k, id), now.includes(k), `${id} ${k}`);
    }
  }
  assert.ok(ALL_PERMISSIONS.every((k) => can(k, "owner")));
  assert.ok(OWNER_ONLY.every((k) => !can(k as never, "principal")));
});

test("every default role is closed under its dependencies", () => {
  for (const [id, set] of Object.entries(DEFAULT_ROLE_PERMISSIONS))
    assert.ok(isClosed(set), id);
  assert.ok(isClosed(store().perms.get("front_desk")!));
});

test("dependencies resolve in both directions", () => {
  const up = withRequired([], "fees.void_receipt");
  assert.deepEqual([...up.next].sort(), ["fees.view", "fees.void_receipt"]);
  assert.deepEqual(up.also, ["fees.view"]);
  assert.ok(entryOf("students.view_fees")!.requires.includes("students.view"));
  const down = withoutDependents(
    ["fees.view", "fees.collect", "fees.adjust", "students.view"],
    "fees.view",
  );
  assert.deepEqual([...down.next], ["students.view"]);
  assert.deepEqual(down.also.sort(), ["fees.adjust", "fees.collect"]);
  assert.ok(entryOf("exams.view_own_result")!.requires.length === 0);
});

test("the registry covers every permission, in module order, with reserved keys flagged", () => {
  assert.equal(REGISTRY.length, ALL_PERMISSIONS.length);
  assert.ok(
    ["roles.view", "users.manage", "audit.view"].every(
      (k) => entryOf(k)!.reserved,
    ),
  );
  assert.ok(entryOf("fees.void_receipt")!.sensitive);
});

test("accounts agree with staff and the seed has the required cases", async () => {
  const s = store();
  assert.equal(activeOwners().length, 1);
  const owner = s.accounts.find((a) => a.roleId === "owner")!;
  assert.equal(owner.staffId, null);
  assert.ok(owner.email.endsWith("@example.com"));
  const staffIds = s.accounts.filter((a) => a.staffId).map((a) => a.staffId);
  assert.equal(new Set(staffIds).size, staffIds.length);
  assert.equal(formerWithAccess().length, 0);
  assert.ok(
    s.accounts.find((a) => a.staffId === "o-01")?.roleId === "principal",
  );
  assert.ok(
    s.accounts.find((a) => a.staffId === "a-01")?.roleId === "accountant",
  );
  const attention = await db.getAttention();
  const keys = attention.map((a) => a.key);
  assert.ok(
    keys.includes("singleOwner") &&
      keys.includes("stale") &&
      keys.includes("expiredInvitations"),
  );
  assert.ok(s.accounts.some((a) => a.status === "deactivated"));
});

test("people are filtered, sorted and paged on the server side", async () => {
  const base = {
    q: "",
    role: "",
    status: "" as const,
    flag: "" as const,
    staff: "",
    sort: "name" as const,
    dir: "asc" as const,
    page: 1,
    pageSize: 10,
  };
  const all = await db.listAccounts(base);
  assert.equal(all.rows.length, 10);
  assert.ok(all.total > 10);
  const teachers = await db.listAccounts({
    ...base,
    role: "teacher",
    pageSize: 50,
  });
  assert.ok(teachers.rows.every((r) => r.roleId === "teacher"));
  const names = teachers.rows.map((r) => r.name);
  assert.deepEqual(
    names,
    [...names].sort((a, b) => a.localeCompare(b)),
  );
});

test("safety: the owner role is locked, reserved keys are refused, a role keeps a view permission", async () => {
  assert.deepEqual(
    await db.saveRolePermissions("owner", ["students.view"], true),
    { ok: false, error: "ownerLocked", detail: undefined },
  );
  assert.equal(
    (await db.saveRolePermissions("student", ["timetable.view"], true)).ok,
    false,
  );
  const made = await db.createRole({
    name: "Librarian",
    description: "",
    from: "blank",
  });
  assert.ok(made.ok);
  const id = (made as { id: string }).id;
  const reserved = await db.saveRolePermissions(
    id,
    ["students.view", "roles.view"],
    true,
  );
  assert.equal(!reserved.ok && reserved.error, "reserved");
  const noView = await db.saveRolePermissions(id, ["fees.void_receipt"], true);
  assert.ok(!noView.ok && ["needsView", "dependency"].includes(noView.error));
  const empty = await db.saveRolePermissions(id, [], true);
  assert.equal(!empty.ok && empty.error, "needsView");
  const open = await db.saveRolePermissions(
    id,
    ["fees.view", "fees.void_receipt"],
    false,
  );
  assert.equal(!open.ok && open.error, "needsConfirm");
  assert.ok(
    (await db.saveRolePermissions(id, ["fees.view", "fees.void_receipt"], true))
      .ok,
  );
  assert.ok(can("fees.void_receipt", id));
  // Duplicates never copy reserved keys.
  const copy = await db.duplicateRole("owner");
  assert.ok(
    copy.ok &&
      !store()
        .perms.get((copy as { id: string }).id)!
        .has("roles.view"),
  );
});

test("safety: names are unique, a role with people cannot be deleted, system roles cannot be deleted", async () => {
  assert.equal(
    (
      (await db.createRole({
        name: "front DESK clerk",
        description: "",
        from: "blank",
      })) as { error: string }
    ).error,
    "nameTaken",
  );
  assert.equal(
    ((await db.deleteRole("front_desk")) as { error: string }).error,
    "roleInUse",
  );
  assert.equal(
    ((await db.deleteRole("teacher")) as { error: string }).error,
    "systemRole",
  );
  const r = await db.createRole({
    name: "Temp",
    description: "",
    from: "front_desk",
  });
  assert.ok(r.ok && (await db.deleteRole((r as { id: string }).id)).ok);
});

test("system roles reset to default and show as modified in between", async () => {
  const before = (await db.getRoleDetail("teacher"))!.granted;
  const trimmed = before.filter((k) => k !== "attendance.mark");
  assert.ok((await db.saveRolePermissions("teacher", trimmed, true)).ok);
  assert.equal((await db.getRoleDetail("teacher"))!.modified, true);
  assert.equal(can("attendance.mark", "teacher"), false);
  assert.ok((await db.resetRole("teacher")).ok);
  assert.equal((await db.getRoleDetail("teacher"))!.modified, false);
  assert.equal(can("attendance.mark", "teacher"), true);
  assert.equal(
    ((await db.resetRole("front_desk")) as { error: string }).error,
    "customRole",
  );
});

test("safety: the last owner cannot be demoted or deactivated, and an owner grant needs acknowledgement", async () => {
  const owner = store().accounts.find((a) => a.roleId === "owner")!;
  assert.equal(
    ((await db.changeRole(owner.id, "principal", false)) as { error: string })
      .error,
    "lastOwner",
  );
  assert.equal(
    ((await db.deactivateAccount(owner.id)) as { error: string }).error,
    "lastOwner",
  );
  const t = store().accounts.find(
    (a) => a.roleId === "teacher" && a.status === "active",
  )!;
  assert.equal(
    ((await db.changeRole(t.id, "owner", false)) as { error: string }).error,
    "needsAck",
  );
  assert.ok((await db.changeRole(t.id, "owner", true)).ok);
  assert.equal(activeOwners().length, 2);
  // With a second owner, the first can step down; the remaining one is protected again.
  assert.ok((await db.changeRole(owner.id, "principal", false)).ok);
  assert.equal(
    ((await db.deactivateAccount(t.id)) as { error: string }).error,
    "lastOwner",
  );
  assert.ok((await db.changeRole(owner.id, "owner", true)).ok);
  assert.ok((await db.changeRole(t.id, "teacher", false)).ok);
  assert.equal(
    ((await db.changeRole(t.id, "teacher", false)) as { error: string }).error,
    "sameRole",
  );
});

test("invitations: one account per person, unique email, links renew for a week, nothing claims to be sent", async () => {
  const people = await db.getInvitableStaff();
  assert.ok(people.length > 0);
  const p = people[0]!;
  const r = (await db.inviteUser({
    staffId: p.id,
    name: "",
    email: "new.person@example.com",
    roleId: "teacher",
    acknowledgeOwner: false,
  })) as Extract<db.MutationResult, { ok: true }>;
  assert.ok(r.ok && r.invitation!.link.includes("invite="));
  assert.equal(store().accounts.find((a) => a.id === r.id)!.status, "invited");
  assert.equal(
    (
      (await db.inviteUser({
        staffId: p.id,
        name: "",
        email: "other@example.com",
        roleId: "teacher",
        acknowledgeOwner: false,
      })) as { error: string }
    ).error,
    "alreadyHasAccount",
  );
  assert.equal(
    (
      (await db.inviteUser({
        staffId: null,
        name: "X Y",
        email: "NEW.person@example.com",
        roleId: "teacher",
        acknowledgeOwner: false,
      })) as { error: string }
    ).error,
    "emailTaken",
  );
  const renewed = (await db.resendInvitation(r.id)) as Extract<
    db.MutationResult,
    { ok: true }
  >;
  assert.ok(renewed.ok && renewed.invitation!.token !== r.invitation!.token);
});

test("ending employment turns the login off, and a former member cannot be reactivated", async () => {
  const a = store().accounts.find(
    (x) => x.staffId === "t-02" && x.status === "active",
  );
  if (!a) return;
  const r = await endEmployment(
    "t-02",
    { date: "2026-12-10", reason: "resigned", notes: "" },
    { role: "owner", staffId: null },
  );
  assert.ok(r.ok);
  assert.equal(a.status, "deactivated");
  assert.equal(formerWithAccess().length, 0);
  assert.equal(
    ((await db.reactivateAccount(a.id)) as { error: string }).error,
    "staffEnded",
  );
});

test("every change wrote an audit event, newest first, and events cannot be edited", async () => {
  const log = store().audit;
  const actions = new Set(log.map((e) => e.action));
  for (const a of [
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
  ] as const) {
    if (a === "role_renamed") continue;
    assert.ok(actions.has(a), a);
  }
  const times = log.map((e) => e.at);
  assert.deepEqual(times, [...times].sort().reverse());
  const perm = log.find((e) => e.action === "role_permissions_changed")!;
  assert.ok(perm.added.length + perm.removed.length > 0);
  const page = await db.listAudit({
    module: "",
    type: "",
    actor: "",
    from: "",
    to: "",
    page: 1,
    pageSize: 5,
  });
  assert.equal(page.rows.length, 5);
  assert.ok(!("updateAudit" in db) && !("deleteAudit" in db));
});

test("renaming a custom role writes an event", async () => {
  const r = (await db.createRole({
    name: "Clerk B",
    description: "",
    from: "blank",
  })) as { id: string };
  assert.ok(
    (await db.updateRole(r.id, { name: "Clerk C", description: "x" })).ok,
  );
  assert.ok(
    store().audit.some(
      (e) => e.action === "role_renamed" && e.toRole === "Clerk C",
    ),
  );
  assert.equal(
    (
      (await db.updateRole("teacher", { name: "T", description: "" })) as {
        error: string;
      }
    ).error,
    "systemRole",
  );
});
