"use server";

import { getLocale } from "next-intl/server";

import { requireSession } from "@/features/(app)/auth";
import { can, type Permission } from "@/config/permissions";
import type { Locale } from "@/i18n/routing";
import * as db from "@/lib/mock/classes";
import type { MutationResult } from "@/lib/mock/classes-shared";

import {
  assignSchema,
  classSchema,
  sectionSchema,
  toTeacherId,
} from "../schemas/class.schema";

// The API is the real authority; these checks stand in for it on the mock.
export type ActionResult =
  MutationResult | { ok: false; error: "invalid" | "forbidden" };

async function guard(permission: Permission): Promise<ActionResult | null> {
  await requireSession((await getLocale()) as Locale);
  return can(permission) ? null : { ok: false, error: "forbidden" };
}
const invalid: ActionResult = { ok: false, error: "invalid" };

export async function createClassAction(input: unknown): Promise<ActionResult> {
  const denied = await guard("classes.manage");
  if (denied) return denied;
  const p = classSchema.safeParse(input);
  if (!p.success) return invalid;
  const { sectionCount, sectionCapacity, createSections, ...rest } = p.data;
  return db.createClass({
    ...rest,
    sections: createSections
      ? { count: sectionCount, capacity: sectionCapacity }
      : undefined,
  });
}

export async function updateClassAction(
  id: string,
  input: unknown,
): Promise<ActionResult> {
  const denied = await guard("classes.manage");
  if (denied) return denied;
  const p = classSchema.safeParse(input);
  if (!p.success) return invalid;
  return db.updateClass(id, p.data);
}

export async function deleteClassAction(id: string): Promise<ActionResult> {
  const denied = await guard("classes.manage");
  return denied ?? db.deleteClass(id);
}

export async function createSectionAction(
  input: unknown,
  reassign: boolean,
): Promise<ActionResult> {
  const denied = await guard("sections.manage");
  if (denied) return denied;
  const p = sectionSchema.safeParse(input);
  if (!p.success) return invalid;
  return db.createSection(
    { ...p.data, teacherId: toTeacherId(p.data.teacherId) },
    reassign,
  );
}

export async function updateSectionAction(
  id: string,
  input: unknown,
  reassign: boolean,
): Promise<ActionResult> {
  const denied = await guard("sections.manage");
  if (denied) return denied;
  const p = sectionSchema.safeParse(input);
  if (!p.success) return invalid;
  const { name, room, capacity, teacherId } = p.data;
  return db.updateSection(
    id,
    { name, room, capacity, teacherId: toTeacherId(teacherId) },
    reassign,
  );
}

export async function deleteSectionAction(id: string): Promise<ActionResult> {
  const denied = await guard("sections.manage");
  return denied ?? db.deleteSection(id);
}

export async function assignTeacherAction(
  input: unknown,
): Promise<ActionResult> {
  const denied = await guard("sections.assign_teacher");
  if (denied) return denied;
  const p = assignSchema.safeParse(input);
  if (!p.success) return invalid;
  return db.assignTeacher(
    p.data.id,
    toTeacherId(p.data.teacherId),
    p.data.reassign,
  );
}

/** Classes and teachers for the pickers. Fetched when a form opens, not with the page. */
export async function getFormOptionsAction() {
  await requireSession((await getLocale()) as Locale);
  return db.getFormOptions();
}
