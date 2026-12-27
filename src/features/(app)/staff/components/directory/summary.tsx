import { CalendarClock, FileWarning, UserCheck, Users } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import { getSummary } from "@/lib/mock/staff";

import { staffHref } from "../../lib/params";
import { Stat } from "../stat-card";

/** Who works here, who is in today, and which records or contracts need attention. */
export async function Summary() {
  const [s, t, format] = await Promise.all([
    getSummary(),
    getTranslations("Staff.summary"),
    getFormatter(),
  ]);
  const n = (v: number) => format.number(v);
  return (
    <section
      aria-label={t("label")}
      className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
    >
      <Stat
        icon={Users}
        label={t("active")}
        value={n(s.active)}
        detail={t("activeDetail", {
          teachers: n(s.teachers),
          others: n(s.others),
          ratio: format.number(s.studentsPerTeacher, {
            maximumFractionDigits: 1,
          }),
        })}
        href="/staff#list"
      />
      <Stat
        icon={UserCheck}
        label={t("inToday")}
        value={n(s.inToday)}
        detail={t("inTodayDetail", {
          leave: n(s.onLeave),
          absent: n(s.absent),
        })}
        href={staffHref({ view: "attendance" })}
      />
      <Stat
        icon={FileWarning}
        label={t("incomplete")}
        value={n(s.incomplete)}
        detail={t("incompleteDetail")}
        href={staffHref({ flag: "incomplete" }) + "#list"}
      />
      <Stat
        icon={CalendarClock}
        label={t("contracts")}
        value={n(s.contractsEnding)}
        detail={t("contractsDetail")}
        href={staffHref({ flag: "contract" }) + "#list"}
      />
    </section>
  );
}
