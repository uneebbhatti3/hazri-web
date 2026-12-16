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
import { Link, usePathname } from "@/i18n/navigation";

type Label = keyof Messages["AppNav"];
type SubLink = { href: string; label: Label };
type NavLink = {
  href: string;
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
      { href: "/dashboard/classes", label: "classes", icon: School },
      { href: "/dashboard/timetable", label: "timetable", icon: CalendarClock },
    ],
  },
  {
    label: "student",
    links: [
      { href: "/dashboard/students", label: "students", icon: GraduationCap },
      {
        href: "/dashboard/attendance",
        label: "attendance",
        icon: CalendarCheck,
      },
      {
        href: "/dashboard/fees",
        label: "fees",
        icon: Wallet,
        items: [
          { href: "/dashboard/fees/challans", label: "challans" },
          { href: "/dashboard/fees/receipts", label: "receipts" },
        ],
      },
    ],
  },
  {
    label: "exam",
    links: [{ href: "/dashboard/exams", label: "exams", icon: BookOpenCheck }],
  },
  {
    label: "hr",
    links: [
      { href: "/dashboard/staff", label: "staff", icon: Users },
      { href: "/dashboard/settings/roles", label: "roles", icon: ShieldCheck },
    ],
  },
  {
    label: "accounts",
    links: [
      { href: "/dashboard/fees/ledger", label: "ledger", icon: Landmark },
    ],
  },
  {
    label: "utilities",
    links: [{ href: "/dashboard/notices", label: "notices", icon: Megaphone }],
  },
  {
    label: "report",
    links: [
      { href: "/dashboard/reports", label: "reports", icon: ChartColumn },
    ],
  },
  {
    label: "settingsSection",
    links: [
      {
        href: "/dashboard/settings",
        label: "settings",
        icon: Settings,
        items: [{ href: "/dashboard/settings/school", label: "schoolProfile" }],
      },
    ],
  },
];

export function NavMain() {
  const t = useTranslations("AppNav");
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/dashboard"
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);

  return navGroups.map((group) => (
    <SidebarGroup key={group.label}>
      <SidebarGroupLabel className="text-[11px] font-semibold tracking-wider uppercase">
        {t(group.label)}
      </SidebarGroupLabel>
      <SidebarMenu>
        {group.links.map(({ href, label, icon: Icon, items }) => {
          const active = isActive(href);
          if (!items) {
            return (
              <SidebarMenuItem key={href}>
                <SidebarMenuButton
                  tooltip={t(label)}
                  isActive={active}
                  render={
                    <Link
                      href={href}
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
              key={href}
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
