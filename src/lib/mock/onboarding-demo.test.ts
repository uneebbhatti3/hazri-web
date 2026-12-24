import assert from "node:assert/strict";
import { test } from "node:test";

import { getSchool } from "./school.ts";
import * as ob from "./onboarding.ts";

test("the seeded school has finished setting up and its Get started card has nothing left to show", async () => {
  const s = (await ob.getState("owner"))!;
  assert.equal(s.status, "completed");
  assert.equal(ob.guardStep(s, "school"), "done");
  const list = (await ob.getStarted("owner"))!;
  assert.equal(list.done, list.total);
  assert.ok(list.items.every((i) => i.done));
  // The seeded numbers still reconcile.
  assert.equal(getSchool().classes.length, 20);
  assert.equal(getSchool().students.length, 1225);
});

test("only the owner has school.setup", async () => {
  for (const role of [
    "principal",
    "accountant",
    "teacher",
    "student",
    "parent",
  ])
    assert.equal(await ob.getState(role), null, role);
});
