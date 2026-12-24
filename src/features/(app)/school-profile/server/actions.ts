"use server";

import { getLocale } from "next-intl/server";

import { currentRoleId } from "@/config/permissions";
import { requireSession } from "@/features/(app)/auth";
import type { Locale } from "@/i18n/routing";
import * as db from "@/lib/mock/school-profile";
import {
  SECTIONS,
  type MutationResult,
  type SectionData,
  type SectionId,
} from "@/lib/mock/school-profile-shared";

// The API is the real authority; the data layer checks the same keys on the mock.
async function session() {
  await requireSession((await getLocale()) as Locale);
  return currentRoleId;
}
const known = (id: string): id is SectionId =>
  (SECTIONS as readonly string[]).includes(id);
const invalid: MutationResult = { ok: false, error: "invalid" };

/** A section's values for its edit form or for Reveal. A role without the key gets null. */
export async function getSectionAction(id: string) {
  const role = await session();
  return known(id) ? db.getSection(role, id) : null;
}

export async function updateSectionAction(
  id: string,
  input: unknown,
  confirm: boolean,
): Promise<MutationResult> {
  const role = await session();
  if (!known(id) || typeof input !== "object" || input === null) return invalid;
  return db.updateSection(
    role,
    id,
    input as SectionData[SectionId],
    confirm === true,
  );
}
