import {
  CalendarCheck,
  Megaphone,
  UserPlus,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";

import { buttonVariants } from "@/components/ui/button";
import { can, type Permission } from "@/config/permissions";
import { Link } from "@/i18n/navigation";

const ACTIONS: readonly {
  key: "collectFee" | "markAttendance" | "addStudent" | "sendNotice";
  icon: LucideIcon;
  href: string;
  permission: Permission;
}[] = [
  {
    key: "collectFee",
    icon: Wallet,
    href: "/dashboard/fees/receipts",
    permission: "fees.collect",
  },
  {
    key: "markAttendance",
    icon: CalendarCheck,
    href: "/dashboard/attendance",
    permission: "attendance.mark",
  },
  {
    key: "addStudent",
    icon: UserPlus,
    href: "/dashboard/students",
    permission: "students.create",
  },
  {
    key: "sendNotice",
    icon: Megaphone,
    href: "/dashboard/notices",
    permission: "notices.send",
  },
];

/** Shortcuts to the everyday tasks the role is allowed to do. */
export function QuickActions() {
  const t = useTranslations("Dashboard.actions");
  const allowed = ACTIONS.filter((a) => can(a.permission));
  if (allowed.length === 0) return null;

  return (
    <nav aria-label={t("title")} className="flex flex-wrap gap-2">
      {allowed.map(({ key, icon: Icon, href }) => (
        <Link
          key={key}
          href={href}
          className={buttonVariants({ variant: "secondary" })}
        >
          <Icon aria-hidden="true" className="size-4" />
          {t(key)}
        </Link>
      ))}
    </nav>
  );
}
