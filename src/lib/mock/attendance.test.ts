// Run with `npm test`. Fails when attendance stops agreeing with the dashboard and the calendar.
import assert from "node:assert/strict";
import { test } from "node:test";

import { statusOn } from "./attendance-core.ts";
import {
  getDaySummary,
  getNotMarked,
  getRegister,
  getRoster,
  saveSection,
} from "./attendance.ts";
import { classAttendance, getSchool, kpis } from "./school.ts";
import { TODAY } from "./today.ts";

const owner = {
  role: "owner",
  teacherId: "",
  studentId: "",
  guardianId: "",
} as const;
const teacher = {
  role: "teacher",
  teacherId: "t-03",
  studentId: "",
  guardianId: "",
} as const;

test("today's counts match the dashboard", async () => {
  const s = await getDaySummary(TODAY, owner);
  assert.equal(s.marked, 1102);
  assert.equal(s.attended, 1045);
  assert.equal(s.absent + s.leave, 57);
  assert.equal(s.present + s.late + s.absent + s.leave, s.marked);
  assert.equal(s.sectionsMarked, 18);
  assert.equal(s.sectionsTotal, 20);
  const k = kpis(getSchool());
  assert.equal(k.attendance.present, s.attended);
  const unmarked = await getNotMarked(TODAY, owner);
  assert.deepEqual(
    unmarked.map((u) => u.label),
    ["Class 4-B", "Class 7-A"],
  );
});

test("Sundays and holidays are not school days", async () => {
  assert.equal((await getDaySummary("2026-12-13", owner)).reason, "sunday");
  assert.equal(
    (await getDaySummary("2026-12-23", owner)).reason,
    "Winter vacation",
  );
  const r = await saveSection(
    { sectionId: "c-5-A", date: "2026-12-13", records: [] },
    owner,
  );
  assert.deepEqual(r.ok ? null : r.error, "notSchoolDay");
});

test("students are counted only from their admission date", () => {
  const school = getSchool();
  const fresh = school.students.find((s) => s.admittedOn > "2026-12-01")!;
  assert.equal(statusOn(school, fresh, "2026-11-20"), null);
  assert.ok(
    statusOn(school, fresh, fresh.admittedOn) !== null ||
      fresh.classId === "c-4-B" ||
      fresh.classId === "c-7-A",
  );
});

test("the register agrees with the day summary", async () => {
  const reg = await getRegister("c-5-A", "2026-12", owner);
  assert.ok(reg);
  const i = reg.days.findIndex((d) => d.date === "2026-12-11");
  const counted = reg.rows.filter((r) => r.cells[i] !== null).length;
  assert.equal(reg.totals[i]!.counted, counted);
  assert.equal(reg.days.find((d) => d.date === "2026-12-13")!.reason, "sunday");
});

test("a teacher can mark only their own section, and marking updates the dashboard", async () => {
  const school = getSchool();
  const before = kpis(school).attendance;
  const roster = await getRoster("c-4-B", TODAY, owner);
  assert.ok(roster && roster.editable && !roster.marked);
  const other = await saveSection(
    {
      sectionId: "c-4-B",
      date: TODAY,
      records: roster.rows.map((r) => ({
        studentId: r.studentId,
        status: "present",
        note: "",
      })),
    },
    teacher,
  );
  assert.ok(!other.ok);
  const saved = await saveSection(
    {
      sectionId: "c-4-B",
      date: TODAY,
      records: roster.rows.map((r, i) => ({
        studentId: r.studentId,
        status: i === 0 ? "absent" : "present",
        note: "",
      })),
    },
    owner,
  );
  assert.ok(saved.ok);
  const after = kpis(school).attendance;
  assert.equal(after.strength, before.strength + roster.rows.length);
  assert.equal(after.present, before.present + roster.rows.length - 1);
  assert.equal(classAttendance(school).filter((c) => !c.marked).length, 1);
});
