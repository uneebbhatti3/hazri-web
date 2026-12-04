import assert from "node:assert/strict";
import { test } from "node:test";

import { leadSchema } from "./lead.schema.ts";

const valid = {
  name: "Ayesha Malik",
  school: "Roshan Grammar School",
  role: "principal",
  city: "Lahore",
  email: "ayesha@example.com",
  phone: "",
  students: "",
  message: "",
};

test("accepts a complete lead with optional fields empty", () => {
  assert.equal(leadSchema.safeParse(valid).success, true);
});

test("accepts a Pakistani phone number and a student count", () => {
  const lead = { ...valid, phone: "+92 300 1234567", students: "640" };
  assert.equal(leadSchema.safeParse(lead).success, true);
});

test("rejects a bad email, phone or count", () => {
  assert.equal(
    leadSchema.safeParse({ ...valid, email: "nope" }).success,
    false,
  );
  assert.equal(
    leadSchema.safeParse({ ...valid, phone: "call me" }).success,
    false,
  );
  assert.equal(
    leadSchema.safeParse({ ...valid, students: "many" }).success,
    false,
  );
});
