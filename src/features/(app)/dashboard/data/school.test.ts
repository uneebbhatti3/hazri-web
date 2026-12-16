// Run with `npm test` (node:test, no extra dependencies).
import assert from "node:assert/strict";
import { test } from "node:test";

import {
  aging,
  attendanceTrend,
  buildSchool,
  classAttendance,
  CURRENT_YEAR,
  dues,
  feeMonths,
  kpis,
  needsAttention,
  payments,
  staffToday,
} from "./school.ts";

const s = buildSchool();
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

test("outstanding card equals the fee chart and the full dues list", () => {
  const k = kpis(s);
  const chartOutstanding = sum(
    feeMonths(s, CURRENT_YEAR).map((m) => m.outstandingPaisa ?? 0),
  );
  const all = dues(s);
  assert.equal(k.outstanding.paisa, chartOutstanding);
  assert.equal(k.outstanding.paisa, sum(all.map((d) => d.paisa)));
  assert.equal(k.outstanding.students, all.length);
});

test("aging buckets add up to the dues list", () => {
  const buckets = aging(s);
  const all = dues(s);
  assert.equal(sum(buckets.map((b) => b.count)), all.length);
  assert.equal(sum(buckets.map((b) => b.paisa)), sum(all.map((d) => d.paisa)));
  assert.equal(
    needsAttention(s).duesOverdue,
    sum(buckets.slice(1).map((b) => b.count)),
  );
});

test("collected this month matches the month-to-date bar and the payments", () => {
  const month = feeMonths(s, CURRENT_YEAR)[s.currentMonth]!;
  assert.equal(month.monthToDate, true);
  assert.equal(kpis(s).collected.paisa, month.collectedPaisa);
  const prefix = `${month.year}-${String(month.month).padStart(2, "0")}`;
  const thisMonth = payments(s).filter((p) => p.paidAt.startsWith(prefix));
  assert.equal(sum(thisMonth.map((p) => p.paisa)), month.collectedPaisa);
});

test("attendance card equals the class list and today's trend point", () => {
  const k = kpis(s);
  const marked = classAttendance(s).filter((c) => c.marked);
  assert.equal(k.attendance.present, sum(marked.map((c) => c.present)));
  assert.equal(k.attendance.strength, sum(marked.map((c) => c.strength)));
  assert.equal(attendanceTrend(s).at(-1)!.rate, k.attendance.rate);
  assert.equal(
    sum(classAttendance(s).map((c) => c.strength)),
    k.students.enrolled,
  );
});

test("staff counts add up", () => {
  const st = staffToday(s);
  assert.equal(st.present + st.leave + st.absent, st.total);
  assert.equal(st.away.length, st.leave + st.absent);
});
