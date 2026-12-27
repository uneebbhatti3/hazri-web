// Run with `npm test`. Fails when the timetable stops agreeing with Classes or the dashboard.
import assert from "node:assert/strict";
import { test } from "node:test";

import { peekSchool, peekSections, peekSubjects } from "./classes.ts";
import { buildSchool, needsAttention, staffToday } from "./school.ts";
import {
  allSlots,
  coverFor,
  deliberateSlots,
  getCoverageToday,
  getHealth,
} from "./timetable.ts";

const key = (s: { sectionId: string; day: string; period: number }) =>
  `${s.sectionId}|${s.day}|${s.period}`;
const slots = allSlots();
const deliberate = deliberateSlots();
const school = buildSchool();

test("no teacher is in two sections at once, except the deliberate clash", () => {
  const seen = new Map<string, number>();
  for (const s of slots) {
    if (!s.teacherId) continue;
    const k = `${s.teacherId}|${s.day}|${s.period}`;
    seen.set(k, (seen.get(k) ?? 0) + 1);
  }
  const doubled = [...seen.values()].filter((n) => n > 1);
  assert.equal(doubled.length, 1);
  const slot = slots.find((s) => deliberate.has(key(s)) && s.teacherId);
  assert.ok(slot);
});

test("each slot's teacher is the one Classes assigns to that subject", () => {
  const sections = new Map(peekSections().map((s) => [s.id, s]));
  for (const s of slots) {
    if (deliberate.has(key(s))) continue;
    const assigned = peekSubjects(sections.get(s.sectionId)!).find(
      (x) => x.name === s.subject,
    );
    assert.equal(s.teacherId, assigned?.teacherId, key(s));
  }
});

test("the timetable has the deliberate issues and nothing else", async () => {
  const h = await getHealth();
  assert.equal(h.unassigned.length, 3);
  assert.equal(h.clashes.length, 1);
  assert.equal(h.over.length, 2);
  assert.ok(h.under.length >= 2 && h.under.length <= 5);
  assert.equal(new Set(h.subjects.map((s) => s.sectionId)).size, 1);
});

test("dashboard coverage matches the timetable", async () => {
  const staff = staffToday(school, coverFor);
  assert.equal(staff.uncovered, 2);
  assert.equal(needsAttention(school, coverFor).teachersUncovered, 2);
  const name = (id: string) =>
    peekSchool().staff.find((m) => m.id === id)!.name;
  const by = (id: string) =>
    staff.away.find((m) => m.id === id)?.substituteName;
  assert.equal(by("t-11"), "Hira Ahmed");
  assert.equal(by("t-30"), name("t-08"));
  assert.equal(by("t-23"), null);
  assert.equal(by("t-38"), null);
  // The same two teachers own every uncovered period in the coverage list.
  const rows = await getCoverageToday();
  const open = new Set(
    rows.filter((r) => !r.substituteId).map((r) => r.teacherId),
  );
  assert.deepEqual([...open].sort(), ["t-23", "t-38"]);
});
