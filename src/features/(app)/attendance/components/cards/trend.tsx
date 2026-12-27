import { CalendarX, ChartColumn } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import { CardEmpty } from "@/components/(app)/card-empty";
import {
  getTrend,
  getWeekdayPattern,
  type Filters,
} from "@/lib/mock/attendance";

import { scope } from "../../lib/params";

import { TrendChart, WeekdayChart } from "./trend-charts";

export async function Trend({
  date,
  range,
}: {
  date: string;
  range: Filters["range"];
}) {
  const [trend, t] = await Promise.all([
    getTrend(date, range, scope),
    getTranslations("Attendance.trend"),
  ]);
  if (trend.points.length === 0) {
    return (
      <CardEmpty
        title={t("title")}
        heading={t("emptyTitle")}
        description={t("emptyDescription")}
        icon={CalendarX}
      />
    );
  }
  return (
    <TrendChart
      points={trend.points}
      average={trend.average ?? 0}
      range={range}
    />
  );
}

export async function Weekday({
  date,
  range,
}: {
  date: string;
  range: Filters["range"];
}) {
  const [rows, t, format] = await Promise.all([
    getWeekdayPattern(date, range, scope),
    getTranslations("Attendance.weekday"),
    getFormatter(),
  ]);
  void format;
  if (rows.length === 0) {
    return (
      <CardEmpty
        title={t("title")}
        heading={t("emptyTitle")}
        description={t("emptyDescription")}
        icon={ChartColumn}
      />
    );
  }
  return <WeekdayChart rows={rows} />;
}
