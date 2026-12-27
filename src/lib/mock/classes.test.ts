// Run with `npm test`. Fails when the classes page stops agreeing with the dashboard.
import assert from "node:assert/strict";
import { test } from "node:test";

import { DEFAULT_FILTERS, listClasses, getSummary } from "./classes.ts";
import { buildSchool, CURRENT_YEAR, feeMonths, kpis } from "./school.ts";

const owner = { role: "owner", teacherId: "" } as const;
const s = buildSchool();
const k = kpis(s);
const rows = (await listClasses(DEFAULT_FILTERS, owner)).groups.flatMap(
  (g) => g.rows,
);
const sum = (pick: (r: (typeof rows)[number]) => number) =>
  rows.reduce((n, r) => n + pick(r), 0);

test("students and sections match the dashboard", async () => {
  const summary = await getSummary(owner);
  assert.equal(summary.students, k.students.enrolled);
  assert.equal(summary.students, 1225);
  assert.equal(summary.sections, 20);
});

test("today's attendance matches the dashboard", () => {
  const marked = rows.filter((r) => r.marked);
  assert.equal(
    sum((r) => (r.marked ? r.present : 0)),
    k.attendance.present,
  );
  assert.equal(
    marked.reduce((n, r) => n + r.strength, 0),
    k.attendance.strength,
  );
  assert.deepEqual(
    rows.filter((r) => !r.marked).map((r) => r.label),
    ["Class 4-B", "Class 7-A"],
  );
});

test("fees collected and billed match the dashboard month", () => {
  const month = feeMonths(s, CURRENT_YEAR).find((m) => m.monthToDate)!;
  assert.equal(
    sum((r) => r.collectedPaisa),
    k.collected.paisa,
  );
  assert.equal(
    sum((r) => r.billedPaisa),
    month.billedPaisa,
  );
});

test("every capacity state exists and two sections have no class teacher", () => {
  const count = (status: string) =>
    rows.filter((r) => r.status === status).length;
  assert.ok(count("over") >= 2 && count("over") <= 3);
  assert.ok(count("full") > 0 && count("near") > 0 && count("available") > 0);
  assert.equal(rows.filter((r) => !r.teacherId).length, 2);
  assert.ok(rows.every((r) => r.capacity >= 60 && r.capacity <= 72));
});
