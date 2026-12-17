"use client";

import { useDirection } from "@base-ui/react/direction-provider";
import { useFormatter, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  XAxis,
  YAxis,
} from "recharts";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Link } from "@/i18n/navigation";
import { LOW_SECTION, RANGES } from "@/lib/mock/attendance-shared";

import { attendanceHref } from "../../lib/params";

const pct = (v: number) => Math.round(v * 1000) / 10;

/** School-wide attendance for each school day, with the low line and a range selector. */
export function TrendChart({
  points,
  average,
  range,
}: {
  points: { date: string; rate: number }[];
  average: number;
  range: string;
}) {
  const t = useTranslations("Attendance.trend");
  const format = useFormatter();
  const rtl = useDirection() === "rtl";
  const params = useSearchParams();
  const data = points.map((p) => ({
    ...p,
    percent: pct(p.rate),
    label: format.dateTime(new Date(`${p.date}T12:00:00Z`), {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    }),
  }));
  const lowest = data.reduce(
    (a, b) => (b.percent < a.percent ? b : a),
    data[0]!,
  );
  const config = {
    percent: { label: t("rate"), color: "var(--primary)" },
  } satisfies ChartConfig;
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>
          {t("summary", {
            average: format.number(average, {
              style: "percent",
              maximumFractionDigits: 1,
            }),
            low: `${lowest.label} (${lowest.percent}%)`,
          })}
        </CardDescription>
        <CardAction className="flex gap-1">
          {RANGES.map((r) => (
            <Button
              key={r}
              size="sm"
              variant={range === r ? "default" : "outline"}
              aria-pressed={range === r}
              render={
                <Link
                  href={
                    attendanceHref({
                      ...Object.fromEntries(params.entries()),
                      range: r,
                    }) + "#trend"
                  }
                  scroll={false}
                />
              }
            >
              {t(`ranges.${r}`)}
            </Button>
          ))}
        </CardAction>
      </CardHeader>
      <CardContent>
        <ChartContainer
          config={config}
          className="aspect-auto h-64 w-full"
          role="img"
          aria-label={t("label")}
        >
          <LineChart
            accessibilityLayer
            data={data}
            margin={{ left: 0, right: 8 }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
              minTickGap={28}
              reversed={rtl}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={40}
              domain={[70, 100]}
              tickFormatter={(v: number) => `${v}%`}
              orientation={rtl ? "right" : "left"}
            />
            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
            <ReferenceLine
              y={LOW_SECTION * 100}
              stroke="var(--danger)"
              strokeDasharray="4 4"
              label={{
                value: t("lowLine", { n: LOW_SECTION * 100 }),
                position: "insideBottomRight",
                fontSize: 11,
              }}
            />
            <Line
              dataKey="percent"
              stroke="var(--color-percent)"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

/** Average attendance for each weekday, with the lowest named in text. */
export function WeekdayChart({
  rows,
}: {
  rows: { weekday: number; rate: number; days: number }[];
}) {
  const t = useTranslations("Attendance.weekday");
  const format = useFormatter();
  const rtl = useDirection() === "rtl";
  const day = (wd: number) =>
    format.dateTime(new Date(Date.UTC(2026, 11, 6 + wd, 12)), {
      weekday: "short",
      timeZone: "UTC",
    });
  const data = rows.map((r) => ({
    ...r,
    label: day(r.weekday),
    percent: pct(r.rate),
  }));
  const lowest = data.reduce(
    (a, b) => (b.percent < a.percent ? b : a),
    data[0]!,
  );
  const config = {
    percent: { label: t("average"), color: "var(--primary)" },
  } satisfies ChartConfig;
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>
          {t("summary", { day: lowest.label, rate: `${lowest.percent}%` })}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer
          config={config}
          className="aspect-auto h-64 w-full"
          role="img"
          aria-label={t("label")}
        >
          <BarChart accessibilityLayer data={data}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              reversed={rtl}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={40}
              domain={[80, 100]}
              tickFormatter={(v: number) => `${v}%`}
              orientation={rtl ? "right" : "left"}
            />
            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
            <Bar
              dataKey="percent"
              fill="var(--color-percent)"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ChartContainer>
        <ul className="sr-only">
          {data.map((r) => (
            <li key={r.weekday}>
              {t("item", { day: r.label, rate: `${r.percent}%` })}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
