import { CalendarClock, Hourglass, Plane } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import { getSummary, listLeave } from "@/lib/mock/staff";
import type { LeaveFilters } from "@/lib/mock/staff-shared";

import { staffHref } from "../../lib/params";
import { Part } from "../part";
import { ListSkeleton, SummarySkeleton } from "../skeleton/skeletons";
import { Stat } from "../stat-card";

import { LeaveTable } from "./leave-table";

async function LeaveSummary() {
  const [s, all, t, format] = await Promise.all([
    getSummary(),
    listLeave({ status: "pending", type: "all", month: "" }),
    getTranslations("Staff.leave"),
    getFormatter(),
  ]);
  const n = (v: number) => format.number(v);
  const open = all.rows.reduce((sum, r) => sum + r.uncoveredPeriods, 0);
  return (
    <section
      aria-label={t("summary")}
      className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
    >
      <Stat
        icon={Hourglass}
        label={t("waiting")}
        value={n(s.pendingLeave)}
        detail={t("waitingDetail")}
        href={staffHref({ view: "leave", status: "pending" })}
      />
      <Stat
        icon={CalendarClock}
        label={t("costTitle")}
        value={n(open)}
        detail={t("costDetail")}
      />
      <Stat
        icon={Plane}
        label={t("onLeaveToday")}
        value={n(s.onLeave)}
        detail={t("onLeaveTodayDetail")}
        href={staffHref({ view: "attendance", status: "leave" })}
      />
    </section>
  );
}

/** Leave: what is waiting, what approving each would cost, and the history. */
export function LeaveView({ filters }: { filters: LeaveFilters }) {
  return (
    <>
      <Part fallback={<SummarySkeleton />}>
        <LeaveSummary />
      </Part>
      <Part fallback={<ListSkeleton />}>
        <LeaveTable filters={filters} />
      </Part>
    </>
  );
}
