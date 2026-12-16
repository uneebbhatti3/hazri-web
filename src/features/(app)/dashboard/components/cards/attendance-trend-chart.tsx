"use client";

import { useDirection } from "@base-ui/react/direction-provider";
import {
  useFormatter,
  useTranslations,
  type DateTimeFormatOptions,
} from "next-intl";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  XAxis,
  YAxis,
  type TooltipContentProps,
  type TooltipValueType,
} from "recharts";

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
  type ChartConfig,
} from "@/components/ui/chart";

const TICKS = [0.8, 0.85, 0.9, 0.95, 1];

/** School-wide share present for each of the last 30 school days, with the "Low" line. */
export function AttendanceTrendChart({
  days,
  threshold,
  viewAll,
}: {
  days: readonly { date: string; rate: number }[];
  threshold: number;
  viewAll: React.ReactNode;
}) {
  const t = useTranslations("Dashboard.trend");
  const format = useFormatter();
  const rtl = useDirection() === "rtl";
  const percent = (n: number, digits = 1) =>
    format.number(n, { style: "percent", maximumFractionDigits: digits });
  const day = (iso: string, opts: DateTimeFormatOptions) =>
    format.dateTime(new Date(`${iso}T12:00:00Z`), { ...opts, timeZone: "UTC" });
  const average = days.reduce((n, d) => n + d.rate, 0) / days.length;
  const config = {
    rate: { label: t("present"), color: "var(--primary)" },
  } satisfies ChartConfig;

  function renderTooltip({
    active,
    label,
  }: TooltipContentProps<TooltipValueType, string | number>) {
    const d = days.find((x) => x.date === label);
    if (!active || !d) return null;
    return (
      <div className="bg-background ring-foreground/10 grid gap-1 rounded-lg px-3 py-2 text-xs shadow-md ring-1">
        <p className="font-medium">
          {day(d.date, { weekday: "short", day: "numeric", month: "short" })}
        </p>
        <p className="flex items-center gap-2">
          <span className="text-muted-foreground">{t("present")}</span>
          <span className="ms-auto font-medium tabular-nums">
            {percent(d.rate)}
          </span>
        </p>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>
          {t("description")} · {t("average", { rate: percent(average) })}
        </CardDescription>
        <CardAction>{viewAll}</CardAction>
      </CardHeader>
      <CardContent className="grid gap-2">
        <ChartContainer config={config} className="aspect-auto h-56 w-full">
          <AreaChart
            accessibilityLayer
            data={[...days]}
            margin={{ left: 0, right: 8 }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={24}
              reversed={rtl}
              tickFormatter={(iso: string) =>
                day(iso, { day: "numeric", month: "short" })
              }
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={44}
              ticks={TICKS}
              domain={[0.8, 1]}
              orientation={rtl ? "right" : "left"}
              tickFormatter={(v: number) => percent(v, 0)}
            />
            <ReferenceLine
              y={threshold}
              stroke="var(--danger)"
              strokeDasharray="4 4"
            />
            <ChartTooltip cursor={false} content={renderTooltip} />
            <Area
              dataKey="rate"
              type="monotone"
              fill="var(--color-rate)"
              fillOpacity={0.15}
              stroke="var(--color-rate)"
              strokeWidth={2}
            />
          </AreaChart>
        </ChartContainer>
        <p className="text-muted-foreground flex items-center gap-2 text-xs">
          <span
            aria-hidden="true"
            className="border-danger w-5 border-t-2 border-dashed"
          />
          {t("threshold", { rate: percent(threshold, 0) })}
        </p>
      </CardContent>
    </Card>
  );
}
