// Single source of truth for the brand. Change the name here, nowhere else.
export const siteConfig = {
  name: "Hazri",
  domain: "hazri.io",
  url: "https://hazri.io",
  contact: {
    hello: "hello@hazri.io",
    security: "security@hazri.io",
  },
  social: [] as readonly { label: string; href: string }[],
  /** The about page shows a team grid when this has entries. */
  team: [] as readonly {
    id: string;
    name: string;
    photo: string;
    role: { en: string; ur: string };
  }[],
} as const;

export const siteFlags = {
  // Pricing is undecided. While false the page stays out of the navigation and
  // the sitemap, and is not indexed.
  pricingPublished: false as boolean,
  // Legal pages stay out of the navigation and sitemap until written.
  legalPublished: false as boolean,
} as const;
