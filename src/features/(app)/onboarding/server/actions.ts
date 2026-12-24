"use server";

import { getLocale } from "next-intl/server";
import { cookies } from "next/headers";

import { currentRoleId } from "@/config/permissions";
import { requireSession } from "@/features/(app)/auth";
import type { Locale } from "@/i18n/routing";
import * as db from "@/lib/mock/onboarding";
import { isStep } from "@/lib/mock/onboarding-shared";

import { DISMISS_COOKIE } from "../lib/params";

// The API is the real authority; the data layer checks school.setup on the mock.
async function session() {
  await requireSession((await getLocale()) as Locale);
  return currentRoleId;
}

/** Saves a step's answers. Anything but a known step and a known mode is refused. */
export async function saveStepAction(input: unknown): Promise<db.SaveResult> {
  const role = await session();
  const v = input as Partial<db.SaveInput> | null;
  if (
    !v ||
    !isStep(v.step) ||
    (v.mode !== "draft" && v.mode !== "complete" && v.mode !== "skip") ||
    (v.next !== undefined && !isStep(v.next))
  )
    return { ok: false, error: "invalid" };
  return db.saveStep(role, v as db.SaveInput);
}

export async function completeAction(): Promise<db.CompleteResult> {
  return db.complete(await session());
}

/** The owner puts the Get started card away. Kept in the session cookie. */
export async function dismissStartedAction() {
  await session();
  (await cookies()).set(DISMISS_COOKIE, "1", { path: "/", sameSite: "lax" });
}
