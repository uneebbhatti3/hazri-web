import {
  CircleCheck,
  CircleSlash,
  CircleX,
  Plane,
  UserCheck,
  type LucideIcon,
  Users,
} from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { can } from "@/config/permissions";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

import { getStaffToday } from "../../data/queries";
import { simulate } from "../../data/simulate";
import { CardEmpty } from "../card-empty";
import { ViewAll } from "../view-all";

const STATUS: Record<
  "present" | "leave" | "absent",
  { icon: LucideIcon; tone: string }
> = {
  present: { icon: CircleCheck, tone: "text-success" },
  leave: { icon: Plane, tone: "text-warning" },
  absent: { icon: CircleX, tone: "text-danger" },
};

/** Staff attendance today: counts, who is away, cover for absent teachers and pending leave. */
export async function StaffToday() {
  const forced = await simulate("staffToday");
  const [staff, t, format] = await Promise.all([
    getStaffToday(),
    getTranslations("Dashboard.staffToday"),
    getFormatter(),
  ]);

  if (forced || staff.total === 0) {
    return (
      <CardEmpty
        title={t("title")}
        heading={t("emptyTitle")}
        description={t("emptyDescription")}
        icon={Users}
      />
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>
          {t("description", { total: format.number(staff.total) })}
        </CardDescription>
        <CardAction>
          <ViewAll href="/dashboard/staff" permission="staff.view" />
        </CardAction>
      </CardHeader>
      <CardContent className="grid gap-4">
        <dl className="grid grid-cols-3 gap-2">
          {(["present", "leave", "absent"] as const).map((key) => {
            const { icon: Icon, tone } = STATUS[key];
            return (
              <div key={key} className="bg-muted/50 rounded-lg p-3">
                <dt className="text-muted-foreground flex items-center gap-1 text-xs">
                  <Icon aria-hidden="true" className={cn("size-3.5", tone)} />
                  {t(key)}
                </dt>
                <dd className="text-xl font-semibold tabular-nums">
                  {format.number(staff[key])}
                </dd>
              </div>
            );
          })}
        </dl>
        {can("staff.leave") && staff.pendingLeave > 0 && (
          <Link
            href="/dashboard/staff"
            className="bg-warning/10 text-warning focus-visible:ring-ring rounded-lg px-3 py-2 text-sm font-medium hover:underline focus-visible:ring-2 focus-visible:outline-none"
          >
            {t("pendingLeave", { count: staff.pendingLeave })}
          </Link>
        )}
        <div className="grid gap-1">
          <h3 className="text-sm font-medium">{t("away")}</h3>
          <ul className="divide-border grid divide-y">
            {staff.away.map((m) => {
              const { icon: Icon, tone } = STATUS[m.status];
              const teacherAbsent =
                m.role === "teacher" && m.status === "absent";
              return (
                <li
                  key={m.id}
                  className="flex items-start justify-between gap-3 py-2 text-sm"
                >
                  <div>
                    <div className="font-medium">{m.name}</div>
                    <div className="text-muted-foreground text-xs">
                      {t(`role.${m.role}`)}
                    </div>
                    {teacherAbsent && (
                      <div
                        className={cn(
                          "mt-0.5 flex items-center gap-1 text-xs",
                          m.substituteName
                            ? "text-muted-foreground"
                            : "text-danger font-medium",
                        )}
                      >
                        {m.substituteName ? (
                          <UserCheck aria-hidden="true" className="size-3" />
                        ) : (
                          <CircleSlash aria-hidden="true" className="size-3" />
                        )}
                        {m.substituteName
                          ? t("covered", { name: m.substituteName })
                          : t("noSubstitute")}
                      </div>
                    )}
                  </div>
                  <span
                    className={cn(
                      "flex items-center gap-1 text-xs font-medium",
                      tone,
                    )}
                  >
                    <Icon aria-hidden="true" className="size-3.5" />
                    {t(m.status)}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
