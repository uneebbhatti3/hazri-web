import assert from "node:assert/strict";
import { test } from "node:test";

import * as ob from "./onboarding.ts";
import { getSchool } from "./school.ts";
import { startNewSchool } from "./tenant.ts";

test("signing up swaps the seeded school for an empty one at the first step", async () => {
  assert.equal((await ob.getState("owner"))!.status, "completed");
  assert.equal(getSchool().classes.length, 20);

  startNewSchool();

  const s = (await ob.getState("owner"))!;
  assert.equal(s.status, "not_started");
  assert.equal(s.step, "school");
  assert.equal(getSchool().classes.length, 0);
  assert.equal(getSchool().students.length, 0);
});
