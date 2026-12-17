// Run with `npm test`. Fails when the students module stops agreeing with the dashboard and Classes.
import assert from "node:assert/strict";
import { test } from "node:test";

import { statusOn } from "./attendance-core.ts";
import { peekSections } from "./classes.ts";
import { TODAY } from "./today.ts";
import {
  aging,
  attendanceTrend,
  classAttendance,
  dues,
  feeMonths,
  CURRENT_YEAR,
  kpis,
} from "./school.ts";
import {
  ABSENCE_STREAK,
  DEFAULT_FILTERS,
  LOW_ATTENDANCE_PERCENT,
  getEnrolmentTrend,
  getSummary,
  listStudents,
  admitStudent,
  peek,
  withdrawStudent,
} from "./students.ts";

const owner = { role: "owner", teacherId: "" } as const;
const { school, store } = peek();
const all = (
  await listStudents({ ...DEFAULT_FILTERS, pageSize: 100, page: 1 }, owner)
).total;

test("1,225 active students across the same sections as Classes", async () => {
  assert.equal(all, 1225);
  assert.equal(school.students.length, 1225);
  assert.equal(new Set(school.students.map((s) => s.classId)).size, 20);
  for (const sec of peekSections()) {
    const mine = school.students.filter((s) => s.classId === sec.id);
    assert.equal(mine.length, sec.strength, sec.label);
    assert.equal(
      mine.filter((s) => s.gender === "male").length,
      sec.boys,
      sec.label,
    );
  }
});

test("roll numbers are unique in each section", () => {
  const seen = new Set<string>();
  for (const s of school.students) {
    const k = `${s.classId}|${s.roll}`;
    assert.ok(!seen.has(k), k);
    seen.add(k);
  }
});

test("dues match the dashboard and the buckets add up", async () => {
  const rows = dues(school);
  const summary = await getSummary(owner);
  assert.equal(summary.withDues, 557);
  assert.equal(summary.duesPaisa, 157_290_000);
  assert.equal(summary.withDues, rows.length);
  const buckets = aging(school);
  assert.deepEqual(
    buckets.map((b) => b.count),
    [407, 94, 15, 41],
  );
  assert.deepEqual(
    buckets.map((b) => b.paisa),
    [76_970_000, 35_510_000, 8_270_000, 36_540_000],
  );
  assert.equal(
    buckets.reduce((n, b) => n + b.paisa, 0),
    summary.duesPaisa,
  );
});

test("fees billed and collected this month match the dashboard", () => {
  const month = feeMonths(school, CURRENT_YEAR).find((m) => m.monthToDate)!;
  assert.equal(month.billedPaisa, 209_830_000);
  assert.equal(month.collectedPaisa, 106_770_000);
});

test("attendance: class totals and the 30-day average are unchanged", () => {
  const today = new Map(classAttendance(school).map((c) => [c.id, c]));
  for (const [id, c] of today) {
    const students = school.students.filter((s) => s.classId === id);
    const present = students.filter((s) => {
      const v = statusOn(school, s, TODAY);
      return v === "present" || v === "late";
    }).length;
    assert.equal(c.marked ? present : 0, c.present, id);
  }
  assert.deepEqual(
    classAttendance(school)
      .filter((c) => !c.marked)
      .map((c) => c.name),
    ["4-B", "7-A"],
  );
  const avg = attendanceTrend(school).reduce((n, d) => n + d.rate, 0) / 30;
  assert.equal((avg * 100).toFixed(1), "94.1");
});

test("this month: 11 admitted and 5 withdrawn, and the trend agrees", async () => {
  const k = kpis(school);
  assert.equal(k.students.joined, 11);
  assert.equal(k.students.withdrawn, 5);
  const trend = await getEnrolmentTrend();
  const december = trend.rows.at(-1)!;
  assert.equal(december.admitted, 11);
  assert.equal(december.withdrawn, 5);
});

test("some students are at risk, some records are incomplete, some guardians have siblings", async () => {
  const summary = await getSummary(owner);
  assert.ok(summary.streak >= 5, `streak ${summary.streak}`);
  assert.ok(summary.lowAttendance >= 5, `low ${summary.lowAttendance}`);
  assert.ok(summary.incomplete >= 20, `incomplete ${summary.incomplete}`);
  const children = new Map<string, number>();
  for (const p of store.profiles.values()) {
    const g = p.guardianIds[0]!;
    children.set(g, (children.get(g) ?? 0) + 1);
  }
  const share =
    [...children.values()].filter((n) => n >= 2).length / children.size;
  assert.ok(share > 0.12 && share < 0.25, `siblings share ${share}`);
  void ABSENCE_STREAK;
  void LOW_ATTENDANCE_PERCENT;
});

test("admitting and withdrawing update Classes and the dashboard", async () => {
  const { getSummary: classesSummary } = await import("./classes.ts");
  const before = {
    classes: (await classesSummary(owner)).students,
    joined: kpis(school).students.joined,
    withdrawn: kpis(school).students.withdrawn,
  };
  const sectionId = "c-5-A";
  const admitted = await admitStudent({
    name: "Test Student",
    gender: "female",
    dob: "2016-03-01",
    previousSchool: null,
    bForm: null,
    address: "House 1, Model Town, Lahore",
    medicalNotes: null,
    guardian: {
      name: "Test Parent",
      relation: "father",
      phone: "0301-1234567",
      existingId: null,
    },
    second: null,
    sectionId,
    roll: "099",
    admittedOn: "2026-12-12",
    confirmDuplicate: false,
  });
  assert.ok(admitted.ok);
  assert.equal((await classesSummary(owner)).students, before.classes + 1);
  assert.equal(kpis(school).students.joined, before.joined + 1);
  // The same roll number cannot be used twice in a section.
  const again = await admitStudent({
    name: "Other",
    gender: "male",
    dob: null,
    previousSchool: null,
    bForm: null,
    address: "x",
    medicalNotes: null,
    guardian: {
      name: "P",
      relation: "father",
      phone: "0302-7654321",
      existingId: null,
    },
    second: null,
    sectionId,
    roll: "099",
    admittedOn: "2026-12-12",
    confirmDuplicate: false,
  });
  assert.deepEqual(again.ok ? null : again.error, "rollTaken");
  if (!admitted.ok) return;
  const out = await withdrawStudent(admitted.id, {
    reason: "relocated",
    date: "2026-12-12",
    notes: "",
  });
  assert.ok(out.ok);
  assert.equal((await classesSummary(owner)).students, before.classes);
  assert.equal(kpis(school).students.withdrawn, before.withdrawn + 1);
});
