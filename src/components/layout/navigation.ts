import {
  BookOpenCheck,
  CalendarClock,
  ClipboardCheck,
  Megaphone,
  Smartphone,
  Users,
  Wallet,
} from "lucide-react";

import { siteFlags } from "@/config/site";

// Navigation structure. Labels are keys in the "Nav" message namespace;
// feature links also have a one-line description under "Nav.desc".
export const featureLinks = [
  { href: "/features/attendance", label: "attendance", icon: ClipboardCheck },
  { href: "/features/fees", label: "fees", icon: Wallet },
  { href: "/features/exams", label: "exams", icon: BookOpenCheck },
  { href: "/features/students", label: "students", icon: Users },
  { href: "/features/timetable", label: "timetable", icon: CalendarClock },
  { href: "/features/notices", label: "notices", icon: Megaphone },
  { href: "/features/parent-app", label: "parentApp", icon: Smartphone },
] as const;

export const solutionLinks = [
  { href: "/for/owners", label: "owners" },
  { href: "/for/teachers", label: "teachers" },
  { href: "/for/admin-staff", label: "adminStaff" },
] as const;

export const pricingLinks = siteFlags.pricingPublished
  ? ([{ href: "/pricing", label: "pricing" }] as const)
  : [];

export const companyLinks = [
  { href: "/about", label: "about" },
  { href: "/security", label: "security" },
  ...pricingLinks,
  { href: "/contact", label: "contact" },
] as const;

export const legalLinks = siteFlags.legalPublished
  ? ([
      { href: "/privacy", label: "privacy" },
      { href: "/terms", label: "terms" },
    ] as const)
  : [];

/** Plain links in the bar, after the Features and Solutions menus. */
export const barLinks = [
  ...pricingLinks,
  { href: "/security", label: "security" },
  { href: "/about", label: "about" },
] as const;
