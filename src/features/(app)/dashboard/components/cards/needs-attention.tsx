import {
  CalendarX,
  ChevronRight,
  ClipboardCheck,
  FileWarning,
  Hourglass,
  Receipt,
  UserX,
  type LucideIcon,
  CircleCheck,
} from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { can, type Permission } from "@/config/permissions";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

import { getNeedsAttention } from "../../data/queries";
import { simulate } from "../../data/simulate";
import { CardEmpty } from "../card-empty";
import { OVERDUE_ATTENTION_DAYS } from "../../data/school";

type Item = {
  key: keyof Awaited<ReturnType<typeof getNeedsAttention>>;
  icon: LucideIcon;
  href: string;
  permission: Permission;
};

const ITEMS: readonly Item[] = [
  {
    key: "attendanceNotMarked",
    icon: CalendarX,
    href: "/dashboard/attendance",
    permission: "attendance.mark",
  },
  {
    key: "teachersUncovered",
    icon: UserX,
    href: "/dashboard/staff",
    permission: "staff.view",
  },
  {
    key: "duesOverdue",
    icon: Hourglass,
    href: "/dashboard/fees/ledger",
    permission: "fees.view",
  },
  {
    key: "challansPending",
    icon: Receipt,
    href: "/dashboard/fees/challans",
    permission: "fees.challans",
  },
  {
    key: "resultsReady",
    icon: ClipboardCheck,
    href: "/dashboard/exams",
    permission: "exams.publish",
  },
  {
    key: "leaveRequests",
    icon: FileWarning,
    href: "/dashboard/staff",
    permission: "staff.leave",
  },
];

/** Open items the owner should act on today, each with its count and module. */
export async function NeedsAttention() {
  const forced = await simulate("needsAttention");
  const [counts, t, format] = await Promise.all([
    getNeedsAttention(),
    getTranslations("Dashboard.attention"),
    getFormatter(),
  ]);

  if (forced || ITEMS.every((i) => !can(i.permission) || counts[i.key] === 0)) {
    return (
      <CardEmpty
        title={t("title")}
        heading={t("emptyTitle")}
        description={t("emptyDescription")}
        icon={CircleCheck}
      />
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>{t("description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="grid gap-1 sm:grid-cols-2">
          {ITEMS.filter((item) => can(item.permission)).map(
            ({ key, icon: Icon, href }) => {
              const count = counts[key];
              return (
                <li key={key}>
                  <Link
                    href={href}
                    className="hover:bg-muted focus-visible:ring-ring flex items-center gap-3 rounded-lg p-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "flex size-8 shrink-0 items-center justify-center rounded-lg",
                        count > 0
                          ? "bg-warning/10 text-warning"
                          : "bg-muted text-muted-foreground",
                      )}
                    >
                      <Icon className="size-4" />
                    </span>
                    <span className="flex-1">
                      {t(key, { days: OVERDUE_ATTENTION_DAYS })}
                    </span>
                    <span className="text-base font-semibold tabular-nums">
                      {format.number(count)}
                    </span>
                    <ChevronRight
                      aria-hidden="true"
                      className="text-muted-foreground size-4 rtl:rotate-180"
                    />
                  </Link>
                </li>
              );
            },
          )}
        </ul>
      </CardContent>
    </Card>
  );
}
