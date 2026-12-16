import { CalendarCheck } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { CardEmpty } from "@/components/(app)/card-empty";

import { getAttendanceTrend } from "../../data/queries";
import { simulate } from "../../data/simulate";
import { LOW_ATTENDANCE } from "@/lib/mock/school";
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
      viewAll={<ViewAll href="/attendance" permission="attendance.view" />}
    />
  );
}
