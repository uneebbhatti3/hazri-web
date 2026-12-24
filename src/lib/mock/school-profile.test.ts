import assert from "node:assert/strict";
import { test } from "node:test";

import { can } from "../../config/permissions.ts";

import { store } from "./roles-store.ts";
import { headcount, getSchool } from "./school.ts";
import * as db from "./school-profile.ts";

const JSON_OF = (v: unknown) => JSON.stringify(v);

test("branding never carries registration, NTN or bank details", async () => {
  const b = await db.getBranding();
  const text = JSON_OF(b);
  for (const secret of [
    "LHR/PVT",
    "1234567-8",
    "PK36EXMP",
    "Example Bank",
    "BL-0231",
  ])
    assert.ok(!text.includes(secret), secret);
  for (const key of ["registration", "ntn", "bank", "account"])
    assert.ok(!Object.keys(b).some((k) => k.toLowerCase().includes(key)), key);
  assert.equal(b.name, "Al-Noor Grammar School");
});

test("sensitive sections are absent for roles without the keys", async () => {
  assert.equal(await db.getSection("principal", "bank"), null);
  assert.equal(await db.getSection("accountant", "identity"), null);
  assert.equal(await db.getSection("teacher", "contact"), null);
  const reg = await db.getSection("principal", "registration");
  assert.ok(reg && reg.registrationNo);
  const bank = await db.getSection("owner", "bank");
  assert.ok(bank && bank.accountNo);
  assert.equal(await db.getCompleteness("teacher"), null);
  assert.equal(await db.getAtGlance("parent"), null);
  assert.equal(await db.getHistory("accountant"), null);
});

test("default permissions: owner all, principal reads and sees registration only", () => {
  for (const k of [
    "school.view",
    "school.update",
    "school.view_registration",
    "school.update_registration",
    "school.view_bank",
    "school.update_bank",
  ] as const)
    assert.ok(can(k, "owner"), k);
  assert.ok(can("school.view", "principal"));
  assert.ok(can("school.view_registration", "principal"));
  for (const k of [
    "school.update",
    "school.view_bank",
    "school.update_bank",
    "school.update_registration",
  ] as const)
    assert.ok(!can(k, "principal"), k);
  for (const r of ["teacher", "accountant", "student", "parent"])
    assert.ok(!can("school.view", r), r);
});

test("exactly three checklist items are missing, and the percentage follows", async () => {
  const c = (await db.getCompleteness("owner"))!;
  const missing = c.items.filter((i) => !i.complete).map((i) => i.id);
  assert.deepEqual(missing.sort(), ["established", "logo", "urduName"]);
  assert.equal(c.percent, Math.round((6 / 9) * 100));
});

test("phone numbers are normalized and checked", () => {
  assert.equal(db.normalizePhone("0300 1234567"), "0300-1234567");
  assert.equal(db.normalizePhone("+92 300 1234567"), "0300-1234567");
  assert.equal(db.normalizePhone("923001234567"), "0300-1234567");
  assert.equal(db.normalizePhone("+92 42 35761234"), "042-35761234");
  assert.equal(db.normalizePhone("12345"), null);
  assert.equal(db.normalizePhone("042-35761234", true), null);
});

test("term overlap and academic year rules", () => {
  const t = (id: string, start: string, end: string) => ({
    id,
    name: id,
    start,
    end,
  });
  assert.deepEqual(
    db.checkTerms(
      [t("a", "2026-04-01", "2026-09-30"), t("b", "2026-10-01", "2027-03-31")],
      4,
    ),
    {},
  );
  assert.equal(
    db.checkTerms(
      [t("a", "2026-04-01", "2026-10-15"), t("b", "2026-10-01", "2027-03-31")],
      4,
    )["terms.1.start"],
    "termOverlap",
  );
  assert.equal(
    db.checkTerms([t("a", "2026-04-01", "2027-04-30")], 4)["terms.0.end"],
    "termOutside",
  );
  assert.equal(
    db.checkTerms([t("a", "2026-09-30", "2026-04-01")], 4)["terms.0.end"],
    "termOrder",
  );
});

test("validation: name, email, website, year, logo, signatory default", async () => {
  const ctx = { currentYear: 2026 };
  const owner = (await db.getSection("owner", "identity"))!;
  assert.equal(
    (
      db.validateSection("identity", { ...owner, nameEn: " " }, ctx) as {
        errors: Record<string, string>;
      }
    ).errors.nameEn,
    "required",
  );
  assert.equal(
    (
      db.validateSection(
        "identity",
        { ...owner, establishedYear: 1850 },
        ctx,
      ) as { errors: Record<string, string> }
    ).errors.establishedYear,
    "year",
  );
  assert.equal(
    (
      db.validateSection(
        "identity",
        { ...owner, establishedYear: 2027 },
        ctx,
      ) as { errors: Record<string, string> }
    ).errors.establishedYear,
    "year",
  );
  const contact = (await db.getSection("owner", "contact"))!;
  const bad = db.validateSection(
    "contact",
    {
      ...contact,
      email: "x",
      website: "http://a.com",
      whatsapp: "042-35761234",
    },
    ctx,
  ) as { errors: Record<string, string> };
  assert.deepEqual(
    [bad.errors.email, bad.errors.website, bad.errors.whatsapp],
    ["email", "website", "whatsapp"],
  );
  assert.equal(
    db.checkLogo("data:image/svg+xml;base64,PHN2Zz48L3N2Zz4="),
    "logoType",
  );
  assert.equal(db.checkLogo("data:image/png;base64,AAAA"), "logoType");
  const png =
    "data:image/png;base64," +
    Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0,
    ]).toString("base64");
  assert.equal(db.checkLogo(png), null);
  const big =
    "data:image/png;base64," +
    Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47]),
      Buffer.alloc(1_100_000),
    ]).toString("base64");
  assert.equal(db.checkLogo(big), "logoSize");
  const lead = (await db.getSection("owner", "leadership"))!;
  assert.equal(db.brandingNow().signatory.name, lead.principal);
});

test("an update writes an audit event with masked values, and only the owner can edit", async () => {
  const before = store().audit.length;
  const bank = (await db.getSection("owner", "bank"))!;
  assert.equal(
    (
      await db.updateSection(
        "principal",
        "bank",
        { ...bank, bankName: "X" },
        true,
      )
    ).ok,
    false,
  );
  const noConfirm = await db.updateSection("owner", "bank", {
    ...bank,
    accountNo: "PK00EXMP0000009999999999",
  });
  assert.deepEqual(noConfirm, { ok: false, error: "confirmNeeded" });
  const r = await db.updateSection(
    "owner",
    "bank",
    { ...bank, accountNo: "PK00EXMP0000009999999999" },
    true,
  );
  assert.ok(r.ok);
  const ev = store().audit[0]!;
  assert.equal(store().audit.length, before + 1);
  assert.equal(ev.action, "school_updated");
  assert.equal(ev.targetType, "school");
  const c = ev.changes.find((x) => x.field === "accountNo")!;
  assert.equal(c.after, "•••• 9999");
  assert.equal(c.before, "•••• 7890");
  assert.ok(!JSON_OF(ev).includes("PK00EXMP"));
  // The principal never sees bank events in the history; the owner does.
  assert.ok(
    !(await db.getHistory("principal", 50))!.some((h) => h.section === "bank"),
  );
  assert.ok(
    (await db.getHistory("owner", 50))!.some((h) => h.section === "bank"),
  );
});

test("a bank change applies to this month's challans and later, earlier months keep the old details", async () => {
  const header = (await db.getChallanHeader("accountant", [
    "2026-11",
    "2026-12",
    "2027-01",
  ]))!;
  assert.equal(header.banks["2026-11"]!.accountNo, "PK36EXMP0000001234567890");
  assert.equal(header.banks["2026-12"]!.accountNo, "PK00EXMP0000009999999999");
  assert.equal(header.banks["2027-01"]!.accountNo, "PK00EXMP0000009999999999");
  assert.equal(await db.getChallanHeader("teacher", ["2026-12"]), null);
});

test("at-a-glance counts equal the Classes, Students and Staff pages", async () => {
  const g = (await db.getAtGlance("owner"))!;
  const h = headcount(getSchool());
  assert.deepEqual(g, {
    sections: 20,
    students: h.students,
    teachers: h.teachers,
    staff: h.staff,
  });
  assert.equal(g.students, 1225);
  assert.equal(g.teachers, 46);
  assert.equal(g.staff, 14);
  assert.equal(g.teachers + g.staff, 60);
});
