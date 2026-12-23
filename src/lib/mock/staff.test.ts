// Run with `npm test`. Fails when staff stops agreeing with the dashboard, Classes or the Timetable.
// Tests that change data come last: they share one in-memory store.
import assert from "node:assert/strict";
import { test } from "node:test";

import { peekSections } from "./classes.ts";
import { getSchool, headcount, needsAttention, staffToday } from "./school.ts";
import {
  DEFAULT_FILTERS,
  addStaff,
  cancelLeave,
  decideLeave,
  endEmployment,
  getAbsentees,
  getDay,
  getEndImpact,
  getLeaveRequest,
  getProfile,
  getRegister,
  getStaffAudit,
  getSummary,
  getTeaching,
  listLeave,
  listStaff,
  recordLeave,
  saveAttendance,
  workingDays,
  type MemberInput,
} from "./staff.ts";
import { statusOn } from "./staff-status.ts";
import { coverFor, getWorkload } from "./timetable.ts";

const owner = { role: "owner", staffId: null } as const;
const principal = { role: "principal", staffId: "o-01" } as const;
const TODAY = "2026-12-12";
const school = getSchool();

test("60 active staff: 46 teachers and 14 others", async () => {
  const s = await getSummary();
  assert.equal(s.active, 60);
  assert.equal(s.teachers, 46);
  assert.equal(s.others, 14);
  const h = headcount(school);
  assert.equal(h.teachers, 46);
  assert.equal(h.staff, 14);
  assert.equal(s.students, 1225);
  assert.equal(s.studentsPerTeacher, 1225 / 46);
});

test("today: 52 in, 3 on leave, 5 absent, as the dashboard shows them", async () => {
  const s = await getSummary();
  assert.equal(s.inToday, 52);
  assert.equal(s.onLeave, 3);
  assert.equal(s.absent, 5);
  assert.equal(s.notMarked, 0);
  const d = staffToday(school, coverFor);
  assert.equal(d.present, 52);
  assert.equal(d.leave, 3);
  assert.equal(d.absent, 5);
  const on = (st: string) =>
    d.away
      .filter((m) => m.status === st)
      .map((m) => m.name)
      .sort();
  assert.deepEqual(
    on("leave"),
    ["Hamza Ahmed", "Amna Chaudhry", "Saima Rauf"].sort(),
  );
  assert.deepEqual(
    on("absent"),
    [
      "Noor Chaudhry",
      "Mahnoor Chaudhry",
      "Usman Rauf",
      "Ali Chaudhry",
      "Ali Rauf",
    ].sort(),
  );
  assert.equal(s.uncovered, 2);
  assert.equal(needsAttention(school, coverFor).teachersUncovered, 2);
});

test("3 leave requests are waiting, for future dates", async () => {
  const { rows, pending } = await listLeave({
    status: "pending",
    type: "all",
    month: "",
  });
  assert.equal(pending, 3);
  assert.equal(rows.length, 3);
  assert.ok(rows.every((r) => r.from > TODAY));
  assert.equal(needsAttention(school).leaveRequests, 3);
  // The three away on leave have approved leave covering today.
  for (const id of ["t-04", "t-17", "a-02"]) {
    assert.equal(statusOn(id, TODAY), "leave");
  }
});

test("leave days count only school days", () => {
  // Saturday to Monday: the Sunday between is not a leave day.
  assert.equal(workingDays("2026-12-12", "2026-12-14"), 2);
  // Thursday to Tuesday over a Sunday.
  assert.equal(workingDays("2026-12-10", "2026-12-15"), 5);
  // Winter vacation is not a school day either.
  assert.equal(workingDays("2026-12-21", "2026-12-23"), 1);
});

test("class teachers and weekly periods match Classes and the Timetable", async () => {
  const sections = peekSections();
  assert.equal(sections.length, 20);
  assert.equal(sections.filter((s) => s.teacherId).length, 18);
  const { rows } = await getWorkload(true);
  for (const r of rows) {
    const t = await getTeaching(r.teacherId);
    assert.equal(t?.weeklyPeriods, r.periods, r.name);
    const led = sections.filter((s) => s.teacherId === r.teacherId);
    assert.equal(t?.classTeacherOf.length, led.length);
  }
});

test("some records are incomplete, some contracts end soon, some staff are former", async () => {
  const s = await getSummary();
  assert.ok(s.incomplete >= 5);
  assert.equal(s.contractsEnding, 3);
  const former = await listStaff({ ...DEFAULT_FILTERS, status: "former" });
  assert.ok(former.total >= 3);
  assert.ok(former.rows.every((r) => r.status === "former" && r.endedOn));
  const incomplete = await listStaff({
    ...DEFAULT_FILTERS,
    flag: "incomplete",
    pageSize: 100,
  });
  assert.equal(incomplete.total, s.incomplete);
  const absentees = await getAbsentees();
  assert.ok(absentees.length >= 3, `${absentees.length} frequent absentees`);
});

test("the principal is staff", async () => {
  const p = await getProfile("o-01", owner);
  assert.equal(p?.member.designation, "Principal");
});

test("the seeded register is the same every time", async () => {
  const a = await getRegister("2026-11", "all");
  const b = await getRegister("2026-11", "all");
  assert.deepEqual(a, b);
  assert.equal(a.rows.length, 60);
  assert.ok(a.days.length > 20);
  const today = await getDay(TODAY, "all");
  assert.equal(today.counts.total, 60);
  assert.equal(today.counts.in, 52);
});

test("approving leave shows its cost in uncovered periods", async () => {
  const d = await getLeaveRequest("lr-31", owner);
  assert.ok(d);
  assert.equal(d.own, false);
  assert.equal(
    d.uncoveredPeriods,
    d.perDay.reduce((n, x) => n + x.periods, 0),
  );
  assert.ok(d.uncoveredPeriods > 0);
});

// --- changes ---------------------------------------------------------------

test("nobody decides their own leave", async () => {
  const r = await decideLeave(
    "lr-33",
    { decision: "approve", comment: null },
    { role: "principal", staffId: "o-03" },
  );
  assert.deepEqual(r, { ok: false, error: "ownLeave" });
  const rec = await recordLeave(
    {
      staffId: "o-01",
      type: "casual",
      from: "2026-12-16",
      to: "2026-12-16",
      reason: "x",
    },
    principal,
  );
  assert.deepEqual(rec, { ok: false, error: "ownLeave" });
});

test("deciding leave updates the counts and the audit trail", async () => {
  const r = await decideLeave(
    "lr-32",
    { decision: "approve", comment: null },
    principal,
  );
  assert.equal(r.ok, true);
  assert.equal((await getSummary()).pendingLeave, 2);
  assert.equal(needsAttention(school).leaveRequests, 2);
  const again = await decideLeave(
    "lr-32",
    { decision: "reject", comment: "no" },
    principal,
  );
  assert.deepEqual(again, { ok: false, error: "notPending" });
  const audit = await getStaffAudit("t-27");
  assert.equal(audit[0]?.action, "leave_approved");
  assert.equal(audit[0]?.by, "o-01");
  assert.equal((await cancelLeave("lr-32", owner)).ok, true);
});

test("leave over the balance or overlapping is refused", async () => {
  const over = await recordLeave(
    {
      staffId: "t-02",
      type: "annual",
      from: "2026-12-01",
      to: "2026-12-19",
      reason: "x",
    },
    owner,
  );
  assert.ok(
    !over.ok && (over.error === "overBalance" || over.error === "overlap"),
  );
  const overlap = await recordLeave(
    {
      staffId: "t-06",
      type: "casual",
      from: "2026-12-15",
      to: "2026-12-15",
      reason: "x",
    },
    owner,
  );
  assert.deepEqual(overlap, { ok: false, error: "overlap" });
});

test("correcting attendance shows in the dashboard and the timetable", async () => {
  assert.equal(statusOn("t-05", TODAY), "present");
  const r = await saveAttendance(
    {
      date: TODAY,
      entries: [{ staffId: "t-05", status: "absent", note: "Called in" }],
    },
    owner,
  );
  assert.equal(r.ok, true);
  assert.equal(statusOn("t-05", TODAY), "absent");
  const d = staffToday(school, coverFor);
  assert.equal(d.absent, 6);
  assert.equal(d.present, 51);
  const audit = await getStaffAudit("t-05");
  assert.equal(audit[0]?.action, "attendance_corrected");
  assert.equal(audit[0]?.data.to, "absent");
  const future = await saveAttendance(
    { date: "2026-12-14", entries: [] },
    owner,
  );
  assert.deepEqual(future, { ok: false, error: "futureDate" });
});

test("adding staff joins the counts; ending employment leaves them", async () => {
  const input: MemberInput = {
    name: "Sana Iqbal",
    gender: "female",
    dob: "1995-04-02",
    phone: "0300-1234567",
    email: null,
    address: "Johar Town, Lahore",
    cnic: "35202-1111111-1",
    emergencyName: "Iqbal Hussain",
    emergencyPhone: "0300-7654321",
    qualification: "M.Sc. Physics, B.Ed",
    experienceYears: 3,
    category: "teacher",
    designation: "Teacher",
    department: "Sciences",
    employmentType: "full_time",
    joinedOn: TODAY,
    contractEndsOn: null,
    salaryRupees: 60000,
    subjects: ["Physics"],
  };
  const r = await addStaff(input, owner);
  assert.ok(r.ok);
  const s = await getSummary();
  assert.equal(s.active, 61);
  assert.equal(s.teachers, 47);
  assert.equal(staffToday(school).total, 61);
  assert.equal((await getDay(TODAY, "notMarked")).rows.length, 1);

  const impact = await getEndImpact("t-01");
  assert.ok(impact && impact.weeklyPeriods > 0);
  const own = await endEmployment(
    "o-01",
    { date: TODAY, reason: "resigned", notes: null },
    principal,
  );
  assert.deepEqual(own, { ok: false, error: "ownEmployment" });
  const end = await endEmployment(
    "t-01",
    { date: TODAY, reason: "resigned", notes: "Moved abroad" },
    owner,
  );
  assert.equal(end.ok, true);
  assert.equal((await getSummary()).active, 60);
  const former = await listStaff({ ...DEFAULT_FILTERS, status: "former" });
  assert.ok(former.rows.some((x) => x.id === "t-01"));
});
