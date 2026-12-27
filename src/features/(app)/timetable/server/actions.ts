"use server";

import { getLocale } from "next-intl/server";
import { z } from "zod";

import { can, type Permission } from "@/config/permissions";
import { requireSession } from "@/features/(app)/auth";
import type { Locale } from "@/i18n/routing";
import * as db from "@/lib/mock/timetable";
import { DAYS, type MutationResult } from "@/lib/mock/timetable-shared";

// The API is the real authority; these checks stand in for it on the mock.
export type ActionResult =
  MutationResult | { ok: false; error: "forbidden" | "invalid" };

async function guard(permission: Permission): Promise<ActionResult | null> {
  await requireSession((await getLocale()) as Locale);
  return can(permission) ? null : { ok: false, error: "forbidden" };
}
const invalid: ActionResult = { ok: false, error: "invalid" };

const target = z.object({
  sectionId: z.string().min(1),
  day: z.enum(DAYS),
  period: z.number().int().min(1).max(20),
});
const slotInput = target.extend({
  subject: z.string().min(1),
  teacherId: z.string().nullable(),
});
const substituteInput = target.extend({ substituteId: z.string().min(1) });
const time = z.string().regex(/^\d{2}:\d{2}$/);
const bellInput = z.object({
  periods: z
    .array(
      z.object({
        number: z.number().nullable(),
        start: time,
        end: time,
        type: z.enum(["lesson", "break"]),
      }),
    )
    .min(1)
    .max(30),
  perDay: z.record(z.enum(DAYS), z.number().int().min(0).max(20)),
});

export async function editSlotAction(input: unknown): Promise<ActionResult> {
  const denied = await guard("timetable.edit_slots");
  if (denied) return denied;
  const p = slotInput.safeParse(input);
  return p.success ? db.editSlot(p.data) : invalid;
}

export async function clearSlotAction(input: unknown): Promise<ActionResult> {
  const denied = await guard("timetable.edit_slots");
  if (denied) return denied;
  const p = target.safeParse(input);
  return p.success ? db.clearSlot(p.data) : invalid;
}

export async function assignSubstituteAction(
  input: unknown,
): Promise<ActionResult> {
  const denied = await guard("timetable.assign_substitute");
  if (denied) return denied;
  const p = substituteInput.safeParse(input);
  return p.success ? db.assignSubstitute(p.data) : invalid;
}

export async function removeSubstituteAction(
  input: unknown,
): Promise<ActionResult> {
  const denied = await guard("timetable.assign_substitute");
  if (denied) return denied;
  const p = target.safeParse(input);
  return p.success ? db.removeSubstitute(p.data) : invalid;
}

export async function updateBellScheduleAction(
  input: unknown,
): Promise<ActionResult> {
  const denied = await guard("timetable.manage_timings");
  if (denied) return denied;
  const p = bellInput.safeParse(input);
  if (!p.success) return invalid;
  const perDay = Object.fromEntries(
    DAYS.map((d) => [d, p.data.perDay[d] ?? 0]),
  ) as Record<(typeof DAYS)[number], number>;
  return db.updateBellSchedule({ periods: p.data.periods, perDay });
}

// Data for the dialogs, fetched when one opens and not with the page.
export async function getSlotOptionsAction(input: unknown) {
  await requireSession((await getLocale()) as Locale);
  const p = target.safeParse(input);
  return p.success ? db.getSlotOptions(p.data) : null;
}

export async function getSuggestionsAction(input: unknown) {
  await requireSession((await getLocale()) as Locale);
  const p = target.safeParse(input);
  return p.success ? db.getSubstituteSuggestions(p.data) : null;
}

export async function getBellScheduleAction() {
  await requireSession((await getLocale()) as Locale);
  return db.getBellSchedule();
}
