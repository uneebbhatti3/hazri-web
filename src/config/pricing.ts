/**
 * Plans for the pricing page, which stays hidden until
 * siteFlags.pricingPublished is true. Add real plans here; text for each id
 * goes in the "Pricing.plans" messages.
 */
export type Plan = {
  id: "school";
  /** Whole rupees per month, or null when the price is agreed by talking. */
  monthlyRupees: number | null;
};

// TODO(owner): real plans, prices and what each includes.
export const pricing: readonly Plan[] = [{ id: "school", monthlyRupees: null }];
