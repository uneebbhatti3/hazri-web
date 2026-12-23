import assert from "node:assert/strict";
import { test } from "node:test";

import { can } from "../../config/permissions.ts";

import * as db from "./notices.ts";
import {
  isRecipient,
  readerFor,
  recipientsOf,
  state,
  statusOf,
} from "./notices-store.ts";
import { statusAt, type Audience } from "./notices-shared.ts";

const everyone = (groups: Audience["groups"]): Audience => ({
  groups,
  scope: "school",
  sections: [],
  duesDays: null,
});

test("the dashboard's five notices reconcile with the board", async () => {
  const recent = await db.getRecent("owner", true, 5);
  assert.equal(recent.length, 5);
  const want = [
    ["Winter vacation from 22 December to 2 January", "everyone", "2026-12-10"],
    ["Second term date sheet for classes 6 to 10", "parents", "2026-12-08"],
    ["Staff meeting on Friday after school", "staff", "2026-12-04"],
    ["December fee challans issued", "parents", "2026-12-01"],
    ["Parent-teacher meeting for classes 1 to 5", "parents", "2026-11-28"],
  ];
  assert.deepEqual(
    recent.map((r) => [r.title.en, r.audience, r.sentOn]),
    want,
  );
  const winter = state().notices.find((n) =>
    n.title.en.startsWith("Winter vacation from"),
  )!;
  assert.equal(winter.priority, "important");
  assert.equal(winter.pinned, true);
  assert.equal(winter.expiresOn, "2027-01-02");
});

test("reference numbers have no gaps", () => {
  const refs = state()
    .notices.map((n) => n.ref)
    .filter((r): r is number => r !== null)
    .sort((a, b) => a - b);
  assert.deepEqual(
    refs,
    refs.map((_, i) => i + 1),
  );
});

test("status is derived from the time", () => {
  const n = {
    publishAt: "2026-12-13T08:00:00+05:00",
    expiresOn: "2026-12-20",
    unpublishedAt: null,
  };
  assert.equal(
    statusAt({ ...n, publishAt: null }, "2026-12-12T09:00:00+05:00"),
    "draft",
  );
  assert.equal(statusAt(n, "2026-12-12T09:00:00+05:00"), "scheduled");
  assert.equal(statusAt(n, "2026-12-13T08:00:00+05:00"), "published");
  assert.equal(statusAt(n, "2026-12-20T23:00:00+05:00"), "published");
  assert.equal(statusAt(n, "2026-12-21T00:10:00+05:00"), "expired");
  assert.equal(
    statusAt(
      { ...n, unpublishedAt: "2026-12-14T10:00:00+05:00" },
      "2026-12-15T09:00:00+05:00",
    ),
    "archived",
  );
  const seeded = new Set(state().notices.map(statusOf));
  for (const s of ["draft", "scheduled", "published", "expired"])
    assert.ok(seeded.has(s as never), s);
});

test("a family counts once", () => {
  const all = recipientsOf(everyone(["parents"]));
  const keys = new Set(all.map((r) => r.key));
  assert.equal(keys.size, all.length);
  const students = recipientsOf(everyone(["students"]));
  assert.ok(all.length < students.length, "families are fewer than students");
});

test("reach follows the scope and the dues filter", () => {
  const school = db.reachOf(everyone(["parents"]));
  const classes = db.reachOf({
    ...everyone(["parents"]),
    scope: "sections",
    sections: ["c-1-A", "c-1-B"],
  });
  const dues = db.reachOf({ ...everyone(["parents"]), duesDays: 31 });
  assert.ok(classes.parents > 0 && classes.parents < school.parents);
  assert.ok(dues.parents > 0 && dues.parents < school.parents);
  const staffOnly = db.reachOf({
    ...everyone(["teachers", "staff"]),
    scope: "sections",
    sections: ["c-1-A"],
  });
  assert.equal(
    staffOnly.total,
    db.reachOf(everyone(["teachers", "staff"])).total,
    "staff are always school-wide",
  );
});

test("a notice with no reach cannot be published", async () => {
  const input = {
    title: { en: "Nobody", ur: "" },
    body: { en: "No one is in this audience.", ur: "" },
    category: "general" as const,
    priority: "normal" as const,
    pinned: false,
    audience: {
      groups: ["parents" as const],
      scope: "school" as const,
      sections: [],
      duesDays: 100_000,
    },
    expiresOn: null,
  };
  const r = await db.createNotice({ ...input, when: "now" }, "owner");
  assert.deepEqual(r, { ok: false, error: "noReach", detail: undefined });
  const draft = await db.createNotice({ ...input, when: "draft" }, "owner");
  assert.ok(draft.ok);
  if (draft.ok) {
    const p = await db.publishNow(draft.id, "owner");
    assert.equal(p.ok, false);
    assert.equal((await db.deleteNotice(draft.id)).ok, true);
  }
});

test("readers only get notices in their audience, and the same rule as recipientsOf", async () => {
  for (const role of ["parent", "student", "teacher", "accountant"]) {
    const reader = readerFor(role);
    const board = await db.getBoard(role, {
      q: "",
      category: "",
      unread: false,
      archived: false,
      page: 1,
      pageSize: 50,
    });
    const archived = await db.getBoard(role, {
      q: "",
      category: "",
      unread: false,
      archived: true,
      page: 1,
      pageSize: 50,
    });
    for (const i of [...board.rows, ...archived.rows]) {
      const n = state().notices.find((x) => x.id === i.id)!;
      assert.ok(isRecipient(n.audience, reader), `${role} ${i.id}`);
      assert.ok(["published", "expired", "archived"].includes(statusOf(n)));
      assert.ok(
        recipientsOf(n.audience).some((r) => r.key === reader.key),
        `${role} listed for ${i.id}`,
      );
    }
  }
  const parent = await db.getBoard("parent", {
    q: "",
    category: "",
    unread: false,
    archived: false,
    page: 1,
    pageSize: 50,
  });
  assert.ok(!parent.rows.some((r) => r.title.en.startsWith("Staff meeting")));
  assert.ok(
    !parent.rows.some((r) => r.title.en.startsWith("Winter vacation homework")),
    "scheduled",
  );
});

test("opening a notice marks it read and moves the manager's rate", async () => {
  const before = await db.getBoard("parent", {
    q: "",
    category: "",
    unread: true,
    archived: false,
    page: 1,
    pageSize: 50,
  });
  assert.ok(before.rows.length > 0, "the parent has unread notices");
  const id = before.rows[0]!.id;
  const rate = (await db.getReadStatus(id))!.read;
  assert.ok((await db.markRead(id, "parent")).ok);
  const after = await db.getBoard("parent", {
    q: "",
    category: "",
    unread: true,
    archived: false,
    page: 1,
    pageSize: 50,
  });
  assert.equal(after.rows.length, before.rows.length - 1);
  assert.equal((await db.getReadStatus(id))!.read, rate + 1);
});

test("a staff-only notice is refused to a parent", async () => {
  const n = state().notices.find((x) =>
    x.title.en.startsWith("Staff meeting"),
  )!;
  assert.equal(await db.getDetail(n.id, "parent", false), null);
  assert.ok(await db.getDetail(n.id, "teacher", false));
});

test("published text can be corrected but audience and schedule are locked", async () => {
  const n = state().notices.find((x) => x.title.en.startsWith("December fee"))!;
  const input = {
    title: { en: "December fee challans issued", ur: n.title.ur },
    body: { en: "Corrected text.", ur: n.body.ur },
    category: n.category,
    priority: n.priority,
    pinned: false,
    audience: everyone(["teachers"]),
    expiresOn: null,
    when: n.publishAt!,
  };
  const r = await db.updateNotice(n.id, input, "owner");
  assert.ok(r.ok);
  assert.equal(n.body.en, "Corrected text.");
  assert.deepEqual(n.audience.groups, ["parents"]);
  assert.ok(n.editedAt);
  const events = await db.getHistory(n.id);
  assert.ok(events.some((e) => e.action === "edited"));
});

test("scheduling, expiry and unpublishing", async () => {
  const created = await db.createNotice(
    {
      title: { en: "Test", ur: "" },
      body: { en: "Body", ur: "" },
      category: "general",
      priority: "normal",
      pinned: false,
      audience: everyone(["teachers"]),
      expiresOn: null,
      when: "2026-12-12T08:00:00+05:00",
    },
    "principal",
  );
  assert.deepEqual(created.ok, false, "schedule in the past");
  const ok = await db.createNotice(
    {
      title: { en: "Test", ur: "" },
      body: { en: "Body", ur: "" },
      category: "general",
      priority: "normal",
      pinned: false,
      audience: everyone(["teachers"]),
      expiresOn: null,
      when: "2026-12-30T08:00:00+05:00",
    },
    "principal",
  );
  assert.ok(ok.ok);
  if (!ok.ok) return;
  assert.equal(
    statusOf(state().notices.find((n) => n.id === ok.id)!),
    "scheduled",
  );
  assert.ok((await db.publishNow(ok.id, "principal")).ok);
  assert.equal(
    statusOf(state().notices.find((n) => n.id === ok.id)!),
    "published",
  );
  assert.ok((await db.unpublish(ok.id, "principal")).ok);
  assert.equal(
    statusOf(state().notices.find((n) => n.id === ok.id)!),
    "archived",
  );
  assert.equal(
    (await db.deleteNotice(ok.id)).ok,
    false,
    "only drafts are deleted",
  );
});

test("list: server-side filter, sort and paging", async () => {
  const all = await db.listNotices({ ...db.DEFAULT_FILTERS, pageSize: 50 });
  const page = await db.listNotices({
    ...db.DEFAULT_FILTERS,
    pageSize: 5,
    page: 2,
  });
  assert.equal(page.rows.length, 5);
  assert.equal(page.total, all.total);
  const fees = await db.listNotices({
    ...db.DEFAULT_FILTERS,
    category: "fees",
    pageSize: 50,
  });
  assert.ok(fees.rows.every((r) => r.category === "fees"));
  const sorted = await db.listNotices({
    ...db.DEFAULT_FILTERS,
    sort: "reach",
    dir: "asc",
    pageSize: 50,
  });
  assert.deepEqual(
    sorted.rows.map((r) => r.reach),
    [...sorted.rows.map((r) => r.reach)].sort((a, b) => a - b),
  );
});

test("attention and engagement", async () => {
  const items = await db.getAttention();
  assert.ok(items.some((i) => i.kind === "staleDraft"));
  assert.ok(
    items.some((i) => i.kind === "underRead"),
    "the winter vacation notice is under-read",
  );
  const eng = await db.getEngagement();
  assert.ok(eng.some((e) => e.rate !== null && e.rate < db.LOW_READ_RATE));
  assert.ok(eng.some((e) => e.rate !== null && e.rate >= db.LOW_READ_RATE));
});

test("permissions: managers and readers", () => {
  assert.ok(
    can("notices.create", "owner") && can("notices.target_by_dues", "owner"),
  );
  assert.ok(
    can("notices.create", "principal") &&
      !can("notices.target_by_dues", "principal"),
  );
  for (const r of ["teacher", "accountant", "student", "parent"] as const) {
    assert.ok(can("notices.view", r), r);
    assert.ok(!can("notices.create", r), r);
  }
});
