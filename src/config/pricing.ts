/**
 * Plans for the pricing page, which stays hidden until
 * siteFlags.pricingPublished is true. Text for each id and feature lives in the
 * "Pricing" messages.
 */
export type PlanId = "starter" | "school" | "campus";

export type Plan = {
  id: PlanId;
  /** Whole rupees per month, or null when the price is agreed by talking. */
  monthlyRupees: number | null;
  highlighted?: boolean;
};

/** A year costs this many months. */
export const YEARLY_MONTHS = 10;

export const pricing: readonly Plan[] = [
  { id: "starter", monthlyRupees: 8_000 },
  { id: "school", monthlyRupees: 15_000, highlighted: true },
  { id: "campus", monthlyRupees: null },
];

/** Rows of the comparison table: which plans include each feature. */
export const planFeatures = [
  { id: "attendance", plans: ["starter", "school", "campus"] },
  { id: "fees", plans: ["starter", "school", "campus"] },
  { id: "parentApp", plans: ["starter", "school", "campus"] },
  { id: "exams", plans: ["school", "campus"] },
  { id: "timetable", plans: ["school", "campus"] },
  { id: "branches", plans: ["campus"] },
  { id: "onboarding", plans: ["campus"] },
] as const satisfies readonly { id: string; plans: readonly PlanId[] }[];
