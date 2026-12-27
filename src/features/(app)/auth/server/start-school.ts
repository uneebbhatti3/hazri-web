"use server";

import { startNewSchool } from "@/lib/mock/tenant";

/** A signup is a new school: start it empty, at the first onboarding step. */
export async function startSchoolAction(): Promise<void> {
  startNewSchool();
}
