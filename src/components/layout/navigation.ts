import { siteFlags } from "@/config/site";

// Navigation structure. Labels are keys in the "Nav" message namespace.
export const productLinks = [
  { href: "/features/attendance", label: "attendance" },
  { href: "/features/fees", label: "fees" },
  { href: "/features", label: "allFeatures" },
] as const;

export const audienceLinks = [
  { href: "/for/principals", label: "principals" },
  { href: "/for/teachers", label: "teachers" },
  { href: "/for/parents", label: "parents" },
] as const;

export const companyLinks = [
  { href: "/about", label: "about" },
  { href: "/security", label: "security" },
] as const;

export const legalLinks = siteFlags.legalPublished
  ? ([
      { href: "/privacy", label: "privacy" },
      { href: "/terms", label: "terms" },
    ] as const)
  : [];

export const navMenus = [
  { label: "product", links: productLinks },
  { label: "audiences", links: audienceLinks },
] as const;
