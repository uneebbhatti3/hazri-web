// Run with `npm test`. Every figure the fees pages must show is asserted here against the school's own model.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

import {
  adjustChallan,
  cancelChallan,
  challanDetail,
  challanSummary,
  collect,
  collectors,
  generateChallans,
  listChallans,
  listReceipts,
  openChallans,
  peekNextReceipt,
  receiptSummary,
  resetFeesStore,
  voidReceipt,
} from "./fees.ts";
import {
  FeesError,
  type Actor,
  type ChallanFilters,
  type FeesPermission,
  type ReceiptFilters,
} from "./fees-shared.ts";
import {
  buildSchool,
  CURRENT_YEAR,
  dues,
  feeMonths,
  payments,
  type School,
} from "./school.ts";

const g = globalThis as unknown as { __hazriSchool?: School };
const school = () => g.__hazriSchool!;
beforeEach(() => {
  g.__hazriSchool = buildSchool();
  resetFeesStore();
});

const ALL: FeesPermission[] = [
  "fees.view",
  "fees.collect",
  "fees.remind",
  "fees.generate_challans",
  "fees.adjust",
  "fees.cancel_challan",
  "fees.void_receipt",
  "fees.view_staff_breakdown",
  "fees.export",
];
const actorOf = (
  role: Actor["role"],
  denied: FeesPermission[] = [],
  studentIds: string[] | null = null,
): Actor => ({
  role,
  staffId: "a-01",
  studentIds,
  can: (p) => !denied.includes(p),
});
const owner = actorOf("owner");
const accountant = actorOf("accountant", [
  "fees.void_receipt",
  "fees.view_staff_breakdown",
]);
const parent = (ids: string[]) =>
  actorOf(
    "parent",
    ALL.filter((p) => p !== "fees.view"),
    ids,
  );
const principal = actorOf("principal", ALL);

const challans = (over: Partial<ChallanFilters> = {}): ChallanFilters => ({
  month: "2026-12",
  section: "",
  grade: "",
  status: "all",
  bucket: "all",
  student: "",
  q: "",
  sort: "section",
  dir: "asc",
  page: 1,
  pageSize: 100,
  ...over,
});
const receipts = (over: Partial<ReceiptFilters> = {}): ReceiptFilters => ({
  range: "year",
  from: "",
  to: "",
  method: "all",
  by: "",
  status: "all",
  student: "",
  q: "",
  sort: "number",
  dir: "desc",
  page: 1,
  pageSize: 100,
  ...over,
});
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const throwsCode = (fn: () => unknown, code: string) =>
  assert.throws(fn, (e) => e instanceof FeesError && e.code === code);

/** An unpaid December challan. */
const firstOwing = () =>
  listChallans(owner, challans({ status: "overdue", sort: "student" }))
    .rows[0]!;

test("December reconciles to the figures the school reports", () => {
  const s = challanSummary(owner, "2026-12");
  assert.equal(s.billedRupees, 2_098_300);
  assert.equal(s.collectedRupees, 1_067_700);
  assert.equal(s.outstandingRupees, 1_030_600);
  assert.equal(s.collectedPercent, 51);
  assert.equal(s.sectionsWith, 18);
  assert.equal(s.sectionsTotal, 20);
  assert.deepEqual(s.pending.map((p) => p.name).sort(), ["10-A", "9-B"]);
});

test("students owing and the aging buckets match", () => {
  const s = challanSummary(owner, "2026-12");
  assert.equal(s.studentsOwing, 557);
  assert.equal(s.owingRupees, 1_572_900);
  assert.deepEqual(
    s.aging.map((b) => b.count),
    [407, 94, 15, 41],
  );
  assert.deepEqual(
    s.aging.map((b) => b.amountRupees),
    [769_700, 355_100, 82_700, 365_400],
  );
});

test("the academic year collected 19,447,800 and the receipts run to 26-09989", () => {
  const months = feeMonths(school(), CURRENT_YEAR);
  const collected = sum(months.map((m) => (m.collectedPaisa ?? 0) / 100));
  const billed = sum(months.map((m) => (m.billedPaisa ?? 0) / 100));
  assert.equal(collected, 19_447_800);
  assert.equal(Math.round((collected / billed) * 1000) / 10, 92.5);
  const latest = listReceipts(owner, receipts())
    .rows.slice(0, 6)
    .map((r) => r.number);
  assert.deepEqual(latest, [
    "26-09989",
    "26-09988",
    "26-09987",
    "26-09986",
    "26-09985",
    "26-09984",
  ]);
  assert.equal(peekNextReceipt(), "26-09990");
});

test("receipt numbers have no gaps and nobody absent or on leave took a payment", () => {
  const all = listReceipts(owner, receipts({ dir: "asc" })).rows;
  all.forEach((r, n) =>
    assert.equal(r.number, `26-${String(n + 1).padStart(5, "0")}`),
  );
  const away = new Set(
    school()
      .staff.filter((m) => m.status !== "present")
      .map((m) => m.name),
  );
  assert.equal(all.filter((r) => away.has(r.by)).length, 0);
  assert.ok(collectors(owner).every((c) => !away.has(c.name)));
});

test("sections add up to the month and every amount is a whole number of rupees", () => {
  const first = listChallans(owner, challans());
  const rows = Array.from(
    { length: first.pages },
    (_, n) => listChallans(owner, challans({ page: n + 1 })).rows,
  ).flat();
  assert.equal(rows.length, first.total);
  assert.equal(sum(rows.map((r) => r.amountRupees)), 2_098_300);
  for (const r of rows) {
    assert.ok(
      Number.isInteger(r.amountRupees) && Number.isInteger(r.balanceRupees),
    );
    assert.equal(r.amountRupees - r.paidRupees, r.balanceRupees);
  }
  const detail = challanDetail(owner, rows[0]!.id);
  assert.equal(
    sum(detail.lines.map((l) => l.amountRupees)),
    detail.amountRupees,
  );
});

test("a payment updates the dashboard figures and the dues list", () => {
  const before = dues(school()).length;
  const r = firstOwing();
  const receipt = collect(owner, {
    idempotencyKey: "k1",
    challanIds: [r.id],
    amountRupees: r.balanceRupees,
    method: "cash",
    expected: { [r.id]: r.balanceRupees },
  });
  assert.equal(receipt.number, "26-09990");
  assert.equal(receipt.amountRupees, r.balanceRupees);
  assert.equal(
    challanSummary(owner, "2026-12").collectedRupees,
    1_067_700 + r.balanceRupees,
  );
  assert.equal(payments(school())[0]!.receipt, "26-09990");
  assert.ok(dues(school()).length <= before);
  assert.equal(peekNextReceipt(), "26-09991");
});

test("a double submit records one receipt", () => {
  const r = firstOwing();
  const input = {
    idempotencyKey: "same",
    challanIds: [r.id],
    amountRupees: r.balanceRupees,
    method: "cash" as const,
    expected: { [r.id]: r.balanceRupees },
  };
  const a = collect(owner, input);
  const b = collect(owner, input);
  assert.equal(a.number, b.number);
  assert.equal(peekNextReceipt(), "26-09991");
  throwsCode(
    () => collect(owner, { ...input, amountRupees: 100 }),
    "FEES_KEY_REUSED",
  );
});

test("overpayment, a stale balance and a missing reference are refused and change nothing", () => {
  const r = firstOwing();
  const base = {
    idempotencyKey: "x",
    challanIds: [r.id],
    amountRupees: r.balanceRupees,
    method: "cash" as const,
    expected: { [r.id]: r.balanceRupees },
  };
  throwsCode(
    () => collect(owner, { ...base, amountRupees: r.balanceRupees + 1 }),
    "FEES_OVERPAYMENT",
  );
  throwsCode(
    () =>
      collect(owner, {
        ...base,
        idempotencyKey: "y",
        expected: { [r.id]: r.balanceRupees + 100 },
      }),
    "FEES_BALANCE_CHANGED",
  );
  throwsCode(
    () => collect(owner, { ...base, idempotencyKey: "z", method: "bank" }),
    "FEES_REFERENCE_REQUIRED",
  );
  throwsCode(
    () => collect(owner, { ...base, idempotencyKey: "w", amountRupees: 0 }),
    "FEES_AMOUNT_INVALID",
  );
  assert.equal(peekNextReceipt(), "26-09990");
  assert.equal(challanDetail(owner, r.id).balanceRupees, r.balanceRupees);
});

test("a part payment leaves a balance, and one receipt can cover siblings", () => {
  const rows = listChallans(owner, challans({ status: "overdue" })).rows;
  const family = rows.find((r) =>
    school().students.some(
      (s) =>
        s.guardianPhone === r.guardianPhone &&
        s.id !== r.studentId &&
        openChallans(owner, [s.id]).length > 0,
    ),
  );
  assert.ok(family, "a family with two students owing");
  const open = openChallans(owner, [family.studentId]);
  assert.ok(new Set(open.map((o) => o.studentId)).size >= 2);
  const total = sum(open.map((o) => o.balanceRupees));
  const part = Math.floor(total / 2 / 100) * 100;
  const r = collect(owner, {
    idempotencyKey: "fam",
    challanIds: open.map((o) => o.id),
    amountRupees: part,
    method: "wallet",
    reference: "JC123",
    expected: Object.fromEntries(open.map((o) => [o.id, o.balanceRupees])),
  });
  assert.equal(r.amountRupees, part);
  assert.equal(sum(r.allocations.map((a) => a.amountRupees)), part);
  assert.equal(r.reference, "JC123");
  const after = openChallans(owner, [family.studentId]);
  assert.equal(sum(after.map((o) => o.balanceRupees)), total - part);
  // The oldest challan is settled first.
  assert.equal(r.allocations[0]!.challanId, open[0]!.id);
});

test("voiding restores every balance, keeps the number, and the next receipt moves on", () => {
  const [a, b] = listChallans(
    owner,
    challans({ status: "overdue", sort: "student" }),
  ).rows;
  assert.ok(a && b);
  const before = challanSummary(owner, "2026-12");
  const dueCount = dues(school()).length;
  const r = collect(owner, {
    idempotencyKey: "v",
    challanIds: [a.id, b.id],
    amountRupees: a.balanceRupees + b.balanceRupees - 100,
    method: "cash",
    expected: { [a.id]: a.balanceRupees, [b.id]: b.balanceRupees },
  });
  const voided = voidReceipt(owner, r.number, "Entered twice by mistake");
  assert.equal(voided.status, "voided");
  assert.deepEqual(challanSummary(owner, "2026-12"), before);
  assert.equal(dues(school()).length, dueCount);
  assert.equal(
    listReceipts(owner, receipts({ q: r.number })).rows[0]!.status,
    "voided",
  );
  assert.equal(peekNextReceipt(), "26-09991");
  throwsCode(
    () => voidReceipt(owner, r.number, "Entered twice by mistake"),
    "FEES_ALREADY_VOIDED",
  );
  const again = collect(owner, {
    idempotencyKey: "v2",
    challanIds: [a.id],
    amountRupees: a.balanceRupees,
    method: "cash",
    expected: { [a.id]: a.balanceRupees },
  });
  assert.equal(again.number, "26-09991");
});

test("adjusting and cancelling need a reason and respect payments", () => {
  const r = firstOwing();
  throwsCode(
    () =>
      adjustChallan(owner, r.id, {
        kind: "discount",
        amountRupees: 100,
        reason: "no",
      }),
    "FEES_REASON_REQUIRED",
  );
  throwsCode(
    () =>
      adjustChallan(owner, r.id, {
        kind: "discount",
        amountRupees: r.balanceRupees + 100,
        reason: "Sibling concession",
      }),
    "FEES_ADJUST_BELOW_PAID",
  );
  const d = adjustChallan(owner, r.id, {
    kind: "discount",
    amountRupees: 100,
    reason: "Sibling concession",
  });
  assert.equal(d.amountRupees, r.amountRupees - 100);
  assert.equal(sum(d.lines.map((l) => l.amountRupees)), d.amountRupees);
  const f = adjustChallan(owner, r.id, {
    kind: "fine",
    amountRupees: 200,
    reason: "Paid late again",
  });
  assert.equal(f.amountRupees, r.amountRupees + 100);
  assert.equal(sum(f.lines.map((l) => l.amountRupees)), f.amountRupees);
  const paid = listChallans(owner, challans({ status: "paid" })).rows[0]!;
  throwsCode(
    () => cancelChallan(owner, paid.id, "Created by mistake"),
    "FEES_HAS_PAYMENTS",
  );
  cancelChallan(owner, r.id, "Created by mistake");
  assert.equal(
    listChallans(owner, challans({ student: r.studentId })).total,
    0,
  );
});

test("generating challans is idempotent and reports what it skipped", () => {
  const first = generateChallans(owner);
  assert.deepEqual(first.created.map((c) => c.name).sort(), ["10-A", "9-B"]);
  assert.ok(first.created.every((c) => c.count > 0));
  assert.equal(challanSummary(owner, "2026-12").sectionsWith, 20);
  const second = generateChallans(owner);
  assert.equal(second.created.length, 0);
  assert.equal(second.skipped.length, 20);
});

test("a role without the permission is refused, and a parent sees only their children", () => {
  const r = firstOwing();
  const stu = school().students.find((s) => s.id === r.studentId)!;
  const other = school().students.find(
    (s) => s.guardianPhone !== stu.guardianPhone,
  )!;
  const p = parent([stu.id]);
  throwsCode(
    () =>
      collect(p, {
        idempotencyKey: "p",
        challanIds: [r.id],
        amountRupees: r.balanceRupees,
        method: "cash",
        expected: { [r.id]: r.balanceRupees },
      }),
    "FEES_FORBIDDEN",
  );
  throwsCode(
    () => voidReceipt(accountant, "26-09989", "Wrong student chosen"),
    "FEES_FORBIDDEN",
  );
  throwsCode(
    () =>
      adjustChallan(p, r.id, {
        kind: "discount",
        amountRupees: 100,
        reason: "Sibling concession",
      }),
    "FEES_FORBIDDEN",
  );
  throwsCode(
    () => cancelChallan(p, r.id, "Created by mistake"),
    "FEES_FORBIDDEN",
  );
  throwsCode(() => generateChallans(p), "FEES_FORBIDDEN");
  throwsCode(() => challanDetail(principal, r.id), "FEES_FORBIDDEN");
  assert.ok(
    listChallans(p, challans({ month: "all" })).rows.every(
      (x) => x.studentId === stu.id,
    ),
  );
  throwsCode(() => challanDetail(parent([other.id]), r.id), "FEES_NOT_FOUND");
  assert.equal(receiptSummary(accountant, "2026-12-12").byStaff, null);
  assert.ok(receiptSummary(owner, "2026-12-12").byStaff);
});

test("5,000 more students still list quickly", () => {
  const s = school();
  const students = s.students.slice();
  for (let n = 0; n < 5_000; n++) {
    const from = students[n % students.length]!;
    const id = `s-x${n}`;
    s.students.push({ ...from, id, index: 100_000 + n });
    for (const i of s.invoices
      .filter((x) => x.studentId === from.id)
      .slice(0, 3))
      s.invoices.push({ ...i, studentId: id });
  }
  const start = performance.now();
  const page = listChallans(owner, challans({ month: "all", pageSize: 50 }));
  const took = performance.now() - start;
  assert.ok(page.total > 5_000);
  assert.ok(took < 3_000, `took ${took}ms`);
});
