// Single source of truth for the brand. Change the name here, nowhere else.
export const siteConfig = {
  name: "Hazri",
  domain: "hazri.io",
  url: "https://hazri.io",
  contact: {
    hello: "hello@hazri.io",
    security: "security@hazri.io",
    // TODO(owner): WhatsApp business number, in international format.
    whatsapp: null as string | null,
  },
  // TODO(owner): social profile links, if any.
  social: [] as readonly { label: string; href: string }[],
} as const;

export const siteFlags = {
  // Pricing is undecided. While false the page stays out of the navigation and
  // the sitemap, and is not indexed.
  pricingPublished: false as boolean,
  // TODO(owner): set to true once the privacy policy and terms are written.
  legalPublished: false as boolean,
} as const;
