"use server";

import { getLocale } from "next-intl/server";

import { can, type Permission } from "@/config/permissions";
import { requireSession } from "@/features/(app)/auth";
import type { Locale } from "@/i18n/routing";
import * as db from "@/lib/mock/attendance";
import type { MutationResult } from "@/lib/mock/attendance-shared";

import { scope } from "../lib/params";
import { correctSchema, saveSchema } from "../schemas/attendance.schema";

// The API is the real authority; these checks stand in for it on the mock.
export type ActionResult =
  MutationResult | { ok: false; error: "forbidden" | "invalid" };

async function guard(permission: Permission): Promise<ActionResult | null> {
  await requireSession((await getLocale()) as Locale);
  return can(permission) ? null : { ok: false, error: "forbidden" };
}
const invalid: ActionResult = { ok: false, error: "invalid" };

export async function saveSectionAction(input: unknown): Promise<ActionResult> {
  const denied = await guard("attendance.mark");
  if (denied) return denied;
  const p = saveSchema.safeParse(input);
  return p.success ? db.saveSection(p.data, scope) : invalid;
}

export async function correctRecordAction(
  input: unknown,
): Promise<ActionResult> {
  const denied = await guard("attendance.mark");
  if (denied) return denied;
  const p = correctSchema.safeParse(input);
  return p.success ? db.correctRecord(p.data, scope) : invalid;
}

/** The roster for the sheet, loaded when it opens and not with the page. */
export async function getRosterAction(sectionId: string, date: string) {
  await requireSession((await getLocale()) as Locale);
  return can("attendance.view") ? db.getRoster(sectionId, date, scope) : null;
}

/** Sections the role may mark, for the section picker. */
export async function getSectionsAction(date: string) {
  await requireSession((await getLocale()) as Locale);
  return can("attendance.view")
    ? (
        await db.getSectionDays(
          date,
          { status: "all", range: "30d", sort: "section", dir: "asc" },
          scope,
        )
      ).map((s) => ({ id: s.id, label: s.label, status: s.status }))
    : [];
}

export async function getRegisterAction(sectionId: string, month: string) {
  await requireSession((await getLocale()) as Locale);
  return can("attendance.view")
    ? db.getRegister(sectionId, month, scope)
    : null;
}
