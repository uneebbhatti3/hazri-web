// Run in its own process (node --test starts one per file), so the new-school tenant is set before anything loads.
import assert from "node:assert/strict";
import { test } from "node:test";

process.env.MOCK_TENANT = "new";
process.env.MOCK_ONBOARDING = "fresh";

const ob = await import("./onboarding.ts");
const { peekSections } = await import("./classes.ts");
const { getSchool } = await import("./school.ts");
const { store } = await import("./roles-store.ts");
const { profileNow } = await import("./school-profile-store.ts");

const school = (): import("./onboarding.ts").SchoolDraft => {
  const d = ob.defaultSchool();
  d.identity.nameEn = "Sunrise Public School";
  d.contact.city = "Lahore";
  d.contact.phone = "042-35761234";
  return d;
};
const today = "2026-12-12";
const auditCount = () => store().audit.length;

test("a new school has an owner and nothing else", async () => {
  const s = getSchool();
  assert.equal(s.students.length, 0);
  assert.equal(s.staff.length, 0);
  assert.equal(s.classes.length, 0);
  assert.equal(peekSections().length, 0);
  assert.deepEqual(
    store().accounts.map((a) => a.roleId),
    ["owner"],
  );
  assert.equal(profileNow().identity.nameEn, "");
});

test("only the owner opens onboarding", async () => {
  assert.ok(await ob.getState("owner"));
  assert.equal(await ob.getState("principal"), null);
  assert.equal(await ob.getState("accountant"), null);
  const r = await ob.complete("accountant");
  assert.deepEqual(r, { ok: false, error: "forbidden" });
});

test("steps open in order and a skipped-ahead address goes to the first open step", () => {
  const s = ob.emptyState();
  assert.equal(ob.guardStep(s, "review"), "school");
  assert.equal(ob.guardStep(s, "academic"), "school");
  assert.equal(ob.guardStep(s, "bogus"), "school");
  assert.equal(ob.guardStep(s, "done"), "school");
  s.steps.school = "completed";
  assert.equal(ob.guardStep(s, "academic"), "academic");
  assert.equal(ob.guardStep(s, "team"), "academic");
  s.steps.academic = "completed";
  assert.equal(ob.guardStep(s, "team"), "team");
  assert.equal(ob.guardStep(s, "school"), "school");
  // The team step is optional, so the review opens once the required steps are done.
  assert.equal(ob.guardStep(s, "review"), "review");
  s.steps.team = "skipped";
  assert.equal(ob.guardStep(s, "review"), "review");
  s.status = "completed";
  assert.equal(ob.guardStep(s, "school"), "done");
});

test("required steps cannot be skipped and the order is enforced when saving", async () => {
  const skip = await ob.saveStep("owner", { step: "school", mode: "skip" });
  assert.equal(!skip.ok && skip.error, "required");
  const locked = await ob.saveStep("owner", {
    step: "academic",
    mode: "draft",
    draft: ob.defaultAcademic(today),
  });
  assert.equal(!locked.ok && locked.error, "locked");
  const bad = await ob.saveStep("owner", {
    step: "school",
    mode: "complete",
    draft: ob.defaultSchool(),
  });
  assert.ok(!bad.ok && bad.errors?.nameEn === "required");
  assert.ok(!bad.ok && bad.errors?.city === "required");
  assert.ok(!bad.ok && bad.errors?.phone === "required");
});

test("class generation uses the Classes module's names and counts sections", () => {
  const d = ob.defaultAcademic(today);
  const plan = ob.planClasses(d);
  assert.deepEqual(ob.countsOf(plan), { classes: 10, sections: 20 });
  assert.equal(plan[0]!.name, "Class 1");
  assert.equal(plan[9]!.wing, "secondary");
  d.overrides["Class 3"] = 4;
  assert.deepEqual(ob.countsOf(ob.planClasses(d)), {
    classes: 10,
    sections: 22,
  });
  const pre = ob.defaultAcademic(today);
  pre.academic.levels = ["preschool", "primary"];
  pre.academic.classesTo = 5;
  assert.deepEqual(
    ob.planClasses(pre).map((c) => c.name),
    ["Nursery", "Prep", "Class 1", "Class 2", "Class 3", "Class 4", "Class 5"],
  );
  assert.ok(ob.suggestTerms(4, today).every((t) => t.start < t.end));
  assert.equal(
    ob.checkAcademic(ob.defaultAcademic(today), { currentYear: 2026 }).ok,
    true,
  );
});

test("a failure rolls everything back and keeps the answers", async () => {
  assert.ok(
    (
      await ob.saveStep("owner", {
        step: "school",
        mode: "complete",
        draft: school(),
      })
    ).ok,
  );
  assert.ok(
    (
      await ob.saveStep("owner", {
        step: "academic",
        mode: "complete",
        draft: ob.defaultAcademic(today),
      })
    ).ok,
  );
  assert.ok(
    (
      await ob.saveStep("owner", {
        step: "team",
        mode: "complete",
        draft: {
          invites: [
            {
              name: "Ayesha Khan",
              email: "ayesha@example.com",
              roleId: "principal",
            },
          ],
        },
      })
    ).ok,
  );
  const audit = auditCount();
  const accounts = store().accounts.length;
  for (const stage of ["school", "classes", "people"] as const) {
    const r = await ob.complete("owner", { failAfter: stage });
    assert.deepEqual(r, { ok: false, error: "failed" }, stage);
    assert.equal(peekSections().length, 0, stage);
    assert.equal(getSchool().classes.length, 0, stage);
    assert.equal(profileNow().identity.nameEn, "", stage);
    assert.equal(auditCount(), audit, stage);
    assert.equal(store().accounts.length, accounts, stage);
    const s = (await ob.getState("owner"))!;
    assert.equal(s.status, "in_progress", stage);
    assert.equal(s.drafts.school?.identity.nameEn, "Sunrise Public School");
  }
});

test("completion is idempotent, even double-clicked, and the counts match the Classes page", async () => {
  const [a, b] = await Promise.all([
    ob.complete("owner"),
    ob.complete("owner"),
  ]);
  assert.ok(a.ok && b.ok);
  const again = await ob.complete("owner");
  assert.ok(again.ok && again.already);
  assert.deepEqual(a.ok && a.result, { classes: 10, sections: 20, invited: 1 });
  // The Classes page, the dashboard's school model and the result agree.
  assert.equal(peekSections().length, 20);
  assert.equal(getSchool().classes.length, 20);
  assert.equal(new Set(peekSections().map((s) => s.id)).size, 20);
  assert.equal(new Set(getSchool().classes.map((c) => c.id)).size, 20);
  assert.equal(profileNow().identity.nameEn, "Sunrise Public School");
  assert.equal(profileNow().academic.terms.length, 2);
  assert.equal(getSchool().students.length, 0);
  // One invitation, written once. It is a link to copy: nothing is sent.
  assert.equal(
    store().accounts.filter((x) => x.roleId === "principal").length,
    1,
  );
  assert.ok(a.ok && a.invitations[0]!.link.includes("invite="));
  assert.equal(
    store().audit.filter((e) => e.action === "school_setup").length,
    1,
  );
  const s = (await ob.getState("owner"))!;
  assert.equal(s.status, "completed");
  assert.equal(s.completedBy, "Imran Qureshi");
  const late = await ob.saveStep("owner", {
    step: "school",
    mode: "draft",
    draft: school(),
  });
  assert.equal(!late.ok && late.error, "completed");
});

test("the checklist is derived from the school's data", async () => {
  const c = (await ob.getStarted("owner"))!;
  const done = Object.fromEntries(c.items.map((i) => [i.id, i.done]));
  assert.deepEqual(done, {
    profile: false,
    teachers: false,
    students: false,
    principal: true,
    notice: false,
  });
  assert.equal(c.done, 1);
  assert.equal(await ob.getStarted("principal"), null);
});
