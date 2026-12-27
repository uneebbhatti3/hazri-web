import { CircleCheck, CircleDashed, CircleX, Clock, Plane } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import { getDay } from "@/lib/mock/staff";

import { staffHref } from "../../lib/params";
import { Stat } from "../stat-card";

/** The day in numbers: who is in, late, absent, on leave or not marked. Each is a filter. */
export async function DaySummary({ date }: { date: string }) {
  const [d, t, format] = await Promise.all([
    getDay(date, "all"),
    getTranslations("Staff.attendance"),
    getFormatter(),
  ]);
  const n = (v: number) => format.number(v);
  const link = (status: string) =>
    staffHref({ view: "attendance", date, status });
  return (
    <section
      aria-label={t("summary")}
      className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5"
    >
      <Stat
        icon={CircleCheck}
        label={t("in")}
        value={n(d.counts.in)}
        detail={t("inDetail", { total: n(d.counts.total) })}
        href={link("in")}
      />
      <Stat
        icon={Clock}
        label={t("late")}
        value={n(d.counts.late)}
        detail={t("lateDetail")}
        href={link("late")}
      />
      <Stat
        icon={CircleX}
        label={t("absent")}
        value={n(d.counts.absent)}
        detail={t("absentDetail")}
        href={link("absent")}
      />
      <Stat
        icon={Plane}
        label={t("leave")}
        value={n(d.counts.leave)}
        detail={t("leaveDetail")}
        href={link("leave")}
      />
      <Stat
        icon={CircleDashed}
        label={t("notMarked")}
        value={n(d.counts.notMarked)}
        detail={t("notMarkedDetail")}
        href={link("notMarked")}
      />
    </section>
  );
}
