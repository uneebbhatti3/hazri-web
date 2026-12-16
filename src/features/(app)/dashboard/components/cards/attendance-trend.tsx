import { CalendarCheck } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { getAttendanceTrend } from "../../data/queries";
import { simulate } from "../../data/simulate";
import { LOW_ATTENDANCE } from "../../data/school";
import { CardEmpty } from "../card-empty";
import { ViewAll } from "../view-all";

import { AttendanceTrendChart } from "./attendance-trend-chart";

/** Loads the last 30 school days and hands them to the client chart. */
export async function AttendanceTrend() {
  const forced = await simulate("attendanceTrend");
  const [days, t] = await Promise.all([
    getAttendanceTrend(),
    getTranslations("Dashboard.trend"),
  ]);
  if (forced || days.length === 0) {
    return (
      <CardEmpty
        title={t("title")}
        heading={t("emptyTitle")}
        description={t("emptyDescription")}
        icon={CalendarCheck}
      />
    );
  }
  return (
    <AttendanceTrendChart
      days={days}
      threshold={LOW_ATTENDANCE}
      viewAll={
        <ViewAll href="/dashboard/attendance" permission="attendance.view" />
      }
    />
  );
}
