import assert from "node:assert/strict";
import { test } from "node:test";

import { type LeadInput, leadSchema, toContactRequest } from "./lead.schema.ts";

const valid: LeadInput = {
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

test("maps the form to the API body and drops empty fields", () => {
  assert.deepEqual(toContactRequest({ ...valid, role: "admin" }), {
    name: "Ayesha Malik",
    schoolName: "Roshan Grammar School",
    role: "OFFICE_STAFF",
    email: "ayesha@example.com",
    city: "Lahore",
    phone: undefined,
    studentCount: undefined,
    message: undefined,
  });
  assert.equal(
    toContactRequest({ ...valid, students: "640" }).studentCount,
    640,
  );
});

test("rejects zero students", () => {
  assert.equal(
    leadSchema.safeParse({ ...valid, students: "0" }).success,
    false,
  );
});
