// Which school the mock layer serves. The seeded school is the default. MOCK_TENANT=new serves a school that
// has only an owner: no classes, students, staff, fees, notices or attendance. Every derived figure still comes
// from the same functions, so an empty school needs no separate code path.
// No imports: node:test runs this file directly.

export type Tenant = "demo" | "new";
export type OnboardingMode = "fresh" | "resume" | "done";

export const tenantOf = (): Tenant =>
  process.env.MOCK_TENANT === "new" ? "new" : "demo";

/** MOCK_ONBOARDING picks where a new school starts. The seeded school has always finished setting up. */
export function onboardingMode(): OnboardingMode {
  if (tenantOf() === "demo") return "done";
  const v = process.env.MOCK_ONBOARDING;
  return v === "resume" || v === "done" ? v : "fresh";
}

/** A new school whose setup is already finished: it is given the default classes so the other pages can be checked. */
export const startsWithClasses = () =>
  tenantOf() === "new" && onboardingMode() === "done";

/**
 * Signing up makes a new school. The mock layer holds one school per server, so this swaps the seeded one for an
 * empty school at the first onboarding step: it drops every mock store, and each one rebuilds empty on its next read.
 * The API replaces this: a signup creates a school row.
 */
export function startNewSchool() {
  process.env.MOCK_TENANT = "new";
  process.env.MOCK_ONBOARDING = "fresh";
  const g = globalThis as Record<string, unknown>;
  for (const k of Object.keys(g)) if (k.startsWith("__hazri")) delete g[k];
}
