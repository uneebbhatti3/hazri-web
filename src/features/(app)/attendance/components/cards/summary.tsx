import {
  CalendarOff,
  CircleCheck,
  Clock,
  UserX,
  type LucideIcon,
} from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import { CardEmpty } from "@/components/(app)/card-empty";
import { Card } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { getDaySummary } from "@/lib/mock/attendance";

import { attendanceHref, scope } from "../../lib/params";

function Stat({
  icon: Icon,
  label,
  value,
  detail,
  href,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  detail: string;
  href?: string;
}) {
  const body = (
    <Card
      size="sm"
      className="hover:ring-primary/40 h-full gap-1 px-4 transition-shadow"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-muted-foreground text-sm">{label}</p>
        <span
          aria-hidden="true"
          className="bg-primary-soft text-primary flex size-8 shrink-0 items-center justify-center rounded-lg"
        >
          <Icon className="size-4" />
        </span>
      </div>
      <p className="text-2xl font-semibold tabular-nums">{value}</p>
      <p className="text-muted-foreground text-xs">{detail}</p>
    </Card>
  );
  return href ? (
    <Link
      href={href}
      className="focus-visible:ring-ring block h-full rounded-xl focus-visible:ring-2 focus-visible:outline-none"
    >
      {body}
    </Link>
  ) : (
    body
  );
}

/** Attendance for the selected date: rate, absent, late and sections marked. */
export async function Summary({ date }: { date: string }) {
  const [s, t, format] = await Promise.all([
    getDaySummary(date, scope),
    getTranslations("Attendance.summary"),
    getFormatter(),
  ]);
  if (s.reason) {
    return (
      <CardEmpty
        title={t("label")}
        heading={t("noSchoolTitle")}
        description={
          s.reason === "sunday" ? t("sunday") : t("holiday", { name: s.reason })
        }
        icon={CalendarOff}
      />
    );
  }
  const n = (v: number) => format.number(v);
  return (
    <section
      aria-label={t("label")}
      className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
    >
      <Stat
        icon={CircleCheck}
        label={t("rate")}
        value={
          s.rate === null
            ? "—"
            : format.number(s.rate, {
                style: "percent",
                maximumFractionDigits: 1,
              })
        }
        detail={t("rateDetail", {
          attended: n(s.attended),
          marked: n(s.marked),
        })}
      />
      <Stat
        icon={UserX}
        label={t("absent")}
        value={n(s.absent + s.leave)}
        detail={t("absentDetail", { leave: n(s.leave) })}
        href={attendanceHref({ date, status: "low" }) + "#sections"}
      />
      <Stat
        icon={Clock}
        label={t("late")}
        value={n(s.late)}
        detail={t("lateDetail")}
      />
      <Stat
        icon={CircleCheck}
        label={t("sections")}
        value={t("ofTotal", {
          n: n(s.sectionsMarked),
          total: n(s.sectionsTotal),
        })}
        detail={
          s.sectionsMarked === s.sectionsTotal
            ? t("allMarked")
            : t("notMarkedDetail", {
                count: n(s.sectionsTotal - s.sectionsMarked),
              })
        }
        href={attendanceHref({ date, status: "not-marked" }) + "#sections"}
      />
    </section>
  );
}
