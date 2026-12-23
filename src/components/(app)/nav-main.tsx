"use client";

import {
  BookOpenCheck,
  CalendarCheck,
  CalendarClock,
  ChartColumn,
  ChevronRightIcon,
  GraduationCap,
  Landmark,
  LayoutDashboard,
  Megaphone,
  School,
  Settings,
  ShieldCheck,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { useTranslations, type Messages } from "next-intl";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import { canOpen, routeOf } from "@/config/routes";
import { Link, usePathname } from "@/i18n/navigation";

type Label = keyof Messages["AppNav"];
type SubLink = { href: string; label: Label };
type NavLink = {
  /** A group that only opens its sub-links has no href of its own. */
  href?: string;
  label: Label;
  icon: LucideIcon;
  items?: readonly SubLink[];
};

// Labels are keys in the "AppNav" message namespace.
const navGroups: readonly { label: Label; links: readonly NavLink[] }[] = [
  {
    label: "dashboard",
    links: [{ href: "/dashboard", label: "dashboard", icon: LayoutDashboard }],
  },
  {
    label: "administration",
    links: [
      { href: "/classes", label: "classes", icon: School },
      { href: "/timetable", label: "timetable", icon: CalendarClock },
    ],
  },
  {
    label: "student",
    links: [
      { href: "/students", label: "students", icon: GraduationCap },
      {
        href: "/attendance",
        label: "attendance",
        icon: CalendarCheck,
      },
      {
        label: "fees",
        icon: Wallet,
        items: [
          { href: "/challans", label: "challans" },
          { href: "/receipts", label: "receipts" },
        ],
      },
    ],
  },
  {
    label: "exam",
    links: [{ href: "/exams", label: "exams", icon: BookOpenCheck }],
  },
  {
    label: "hr",
    links: [
      { href: "/staff", label: "staff", icon: Users },
      { href: "/roles", label: "roles", icon: ShieldCheck },
    ],
  },
  {
    label: "accounts",
    links: [{ href: "/fees/ledger", label: "ledger", icon: Landmark }],
  },
  {
    label: "utilities",
    links: [{ href: "/notices", label: "notices", icon: Megaphone }],
  },
  {
    label: "report",
    links: [{ href: "/reports", label: "reports", icon: ChartColumn }],
  },
  {
    label: "settingsSection",
    links: [
      {
        href: "/settings",
        label: "settings",
        icon: Settings,
        items: [{ href: "/settings/school", label: "schoolProfile" }],
      },
    ],
  },
];

/** Hides what the session's role cannot open. Pages missing from the route config stay visible. */
function visibleGroups(granted: ReadonlySet<string>) {
  const shown = (href: string) => canOpen(routeOf(href), granted);
  return navGroups
    .map((group) => ({
      ...group,
      links: group.links
        .map((link) =>
          link.items
            ? { ...link, items: link.items.filter((sub) => shown(sub.href)) }
            : link,
        )
        .filter((link) =>
          link.items ? link.items.length > 0 : shown(link.href!),
        ),
    }))
    .filter((group) => group.links.length > 0);
}

export function NavMain({ granted }: { granted: readonly string[] }) {
  const t = useTranslations("AppNav");
  const pathname = usePathname();
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return visibleGroups(new Set(granted)).map((group) => (
    <SidebarGroup key={group.label}>
      <SidebarGroupLabel className="text-[11px] font-semibold tracking-wider uppercase">
        {t(group.label)}
      </SidebarGroupLabel>
      <SidebarMenu>
        {group.links.map(({ href, label, icon: Icon, items }) => {
          const active = items
            ? items.some((sub) => isActive(sub.href))
            : isActive(href!);
          if (!items) {
            return (
              <SidebarMenuItem key={href}>
                <SidebarMenuButton
                  tooltip={t(label)}
                  isActive={active}
                  render={
                    <Link
                      href={href!}
                      aria-current={active ? "page" : undefined}
                    />
                  }
                >
                  <Icon />
                  <span>{t(label)}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          }
          return (
            <Collapsible
              key={href ?? label}
              defaultOpen={active}
              className="group/collapsible"
              render={<SidebarMenuItem />}
            >
              <CollapsibleTrigger
                render={<SidebarMenuButton tooltip={t(label)} />}
              >
                <Icon />
                <span>{t(label)}</span>
                <ChevronRightIcon className="ms-auto transition-transform duration-200 group-data-open/collapsible:rotate-90" />
              </CollapsibleTrigger>
              <CollapsibleContent>
                <SidebarMenuSub>
                  {items.map((sub) => {
                    const subActive = isActive(sub.href);
                    return (
                      <SidebarMenuSubItem key={sub.href}>
                        <SidebarMenuSubButton
                          isActive={subActive}
                          render={
                            <Link
                              href={sub.href}
                              aria-current={subActive ? "page" : undefined}
                            />
                          }
                        >
                          <span>{t(sub.label)}</span>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    );
                  })}
                </SidebarMenuSub>
              </CollapsibleContent>
            </Collapsible>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  ));
}
