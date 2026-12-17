"use server";

import { getLocale } from "next-intl/server";

import { can, mockSession, type Permission } from "@/config/permissions";
import { requireSession } from "@/features/(app)/auth";
import type { Locale } from "@/i18n/routing";
import * as db from "@/lib/mock/students";
import type { Filters, MutationResult } from "@/lib/mock/students-shared";

import {
  admissionSchema,
  editSchema,
  sectionSchema,
  withdrawSchema,
} from "../schemas/student.schema";

// The API is the real authority; these checks stand in for it on the mock.
export type ActionResult =
  MutationResult | { ok: false; error: "forbidden" | "invalid" };

const scope = {
  role: mockSession.role,
  teacherId: mockSession.teacherId,
} as const;

async function guard(permission: Permission): Promise<ActionResult | null> {
  await requireSession((await getLocale()) as Locale);
  return can(permission) ? null : { ok: false, error: "forbidden" };
}
const invalid: ActionResult = { ok: false, error: "invalid" };
const nullIfEmpty = (v: string) => (v.trim() === "" ? null : v.trim());
const roll3 = (v: string) => v.padStart(3, "0");

export async function admitStudentAction(
  input: unknown,
): Promise<ActionResult> {
  const denied = await guard("students.create");
  if (denied) return denied;
  const p = admissionSchema.safeParse(input);
  if (!p.success) return invalid;
  const d = p.data;
  return db.admitStudent({
    name: d.name,
    gender: d.gender,
    dob: nullIfEmpty(d.dob),
    previousSchool: nullIfEmpty(d.previousSchool),
    bForm: nullIfEmpty(d.bForm),
    address: d.address,
    medicalNotes: nullIfEmpty(d.medicalNotes),
    guardian: {
      name: d.guardianName,
      relation: d.guardianRelation,
      phone: d.guardianPhone,
      existingId: nullIfEmpty(d.existingGuardianId),
    },
    second: d.secondName
      ? { name: d.secondName, relation: d.secondRelation, phone: d.secondPhone }
      : null,
    sectionId: d.sectionId,
    roll: roll3(d.roll),
    admittedOn: d.admittedOn,
    confirmDuplicate: d.confirmDuplicate,
  });
}

export async function updateStudentAction(
  id: string,
  input: unknown,
): Promise<ActionResult> {
  const denied = await guard("students.update");
  if (denied) return denied;
  const p = editSchema.safeParse(input);
  if (!p.success) return invalid;
  const d = p.data;
  return db.updateStudent(id, {
    name: d.name,
    gender: d.gender,
    dob: nullIfEmpty(d.dob),
    previousSchool: nullIfEmpty(d.previousSchool),
    bForm: nullIfEmpty(d.bForm),
    address: d.address,
    medicalNotes: nullIfEmpty(d.medicalNotes),
    guardian: {
      name: d.guardianName,
      relation: d.guardianRelation,
      phone: d.guardianPhone,
    },
  });
}

export async function changeSectionAction(
  id: string,
  input: unknown,
): Promise<ActionResult> {
  const denied = await guard("students.change_section");
  if (denied) return denied;
  const p = sectionSchema.safeParse(input);
  return p.success
    ? db.changeSection(id, p.data.sectionId, roll3(p.data.roll))
    : invalid;
}

export async function withdrawStudentAction(
  id: string,
  input: unknown,
): Promise<ActionResult> {
  const denied = await guard("students.withdraw");
  if (denied) return denied;
  const p = withdrawSchema.safeParse(input);
  return p.success ? db.withdrawStudent(id, p.data) : invalid;
}

// Data for forms and exports, fetched when they are needed and not with the page.
export async function getSectionOptionsAction() {
  await requireSession((await getLocale()) as Locale);
  return db.getSectionOptions();
}
export async function getNextRollAction(sectionId: string) {
  await requireSession((await getLocale()) as Locale);
  return db.getNextRoll(sectionId);
}
export async function findGuardianAction(phone: string) {
  await requireSession((await getLocale()) as Locale);
  return db.findGuardianByPhone(phone);
}
export async function findDuplicateAction(
  name: string,
  dob: string,
  ignoreId?: string,
) {
  await requireSession((await getLocale()) as Locale);
  return db.findDuplicate(name, dob, ignoreId);
}
export async function getStudentAction(id: string) {
  await requireSession((await getLocale()) as Locale);
  return can("students.view") ? db.getStudent(id, scope) : null;
}

/** B-form and medical notes, only for a role that may see them and only when asked for. */
export async function revealSensitiveAction(id: string) {
  await requireSession((await getLocale()) as Locale);
  if (!can("students.view_sensitive")) return null;
  const s = await db.getStudent(id, scope);
  return s ? { bForm: s.bForm, medicalNotes: s.medicalNotes } : null;
}

/** Every student matching the filters, as plain rows for the CSV. Never B-form, CNIC or medical notes. */
export async function exportStudentsAction(filters: Filters) {
  await requireSession((await getLocale()) as Locale);
  if (!can("students.view")) return [];
  return db.exportStudents(filters, scope);
}

export async function getRowsAction(ids: string[]) {
  await requireSession((await getLocale()) as Locale);
  return can("students.view") ? db.getRowsByIds(ids, scope) : [];
}
