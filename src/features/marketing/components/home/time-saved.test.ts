import assert from "node:assert/strict";
import { test } from "node:test";

import { hazriMinutes, hoursSavedPerMonth } from "./time-saved.ts";

test("a small class still takes a minute on Hazri", () => {
  assert.equal(hazriMinutes(10), 1);
  assert.equal(hazriMinutes(60), 2);
});

test("hours saved per month", () => {
  // 15 classes x (10 - 1.1333) minutes x 22 days / 60 = 48.77 hours.
  const hours = hoursSavedPerMonth({
    classes: 15,
    students: 34,
    minutes: 10,
    days: 22,
  });
  assert.ok(Math.abs(hours - 48.77) < 0.01);
});

test("never negative when a paper roll call is already fast", () => {
  assert.equal(
    hoursSavedPerMonth({ classes: 5, students: 40, minutes: 1, days: 20 }),
    0,
  );
});
