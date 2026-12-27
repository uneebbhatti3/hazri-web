// Which permission opens which page. The sidebar and the route guard both read this.
// A page missing here is not gated (its entry in the sidebar stays visible to everyone).
import type { Permission } from "./permissions";

export type AppRoute = {
  href: string;
  /** Opens with any one of these. Empty means everyone. */
  anyOf: readonly Permission[];
  /** Key in the "AppNav" messages. */
  label: string;
};

export const APP_ROUTES: readonly AppRoute[] = [
  { href: "/dashboard", anyOf: [], label: "dashboard" },
  { href: "/classes", anyOf: ["classes.view"], label: "classes" },
  { href: "/timetable", anyOf: ["timetable.view"], label: "timetable" },
  { href: "/students", anyOf: ["students.view"], label: "students" },
  { href: "/attendance", anyOf: ["attendance.view"], label: "attendance" },
  { href: "/challans", anyOf: ["fees.view"], label: "challans" },
  { href: "/receipts", anyOf: ["fees.view"], label: "receipts" },
  {
    href: "/exams",
    anyOf: ["exams.view", "exams.view_own_result"],
    label: "exams",
  },
  { href: "/staff", anyOf: ["staff.view"], label: "staff" },
  { href: "/roles", anyOf: ["roles.view"], label: "roles" },
  { href: "/notices", anyOf: ["notices.view"], label: "notices" },
  { href: "/school-profile", anyOf: ["school.view"], label: "schoolProfile" },
];

/** The route a path belongs to: the longest href that prefixes it. */
export function routeOf(pathname: string): AppRoute | undefined {
  return APP_ROUTES.filter(
    (r) => pathname === r.href || pathname.startsWith(`${r.href}/`),
  ).sort((a, b) => b.href.length - a.href.length)[0];
}

export const canOpen = (
  route: AppRoute | undefined,
  granted: ReadonlySet<string>,
) =>
  !route || route.anyOf.length === 0 || route.anyOf.some((p) => granted.has(p));
