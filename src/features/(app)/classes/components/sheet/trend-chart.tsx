"use client";

import { useFormatter, useTranslations } from "next-intl";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

/** Share present on each of the last 30 school days. */
export function TrendChart({
  days,
}: {
  days: { date: string; rate: number }[];
}) {
  const t = useTranslations("Classes.sheet.attendance");
  const format = useFormatter();
  const config = {
    rate: { label: t("presentLabel"), color: "var(--primary)" },
  } satisfies ChartConfig;
  const data = days.map((d) => ({
    ...d,
    percent: Math.round(d.rate * 100),
    label: format.dateTime(new Date(`${d.date}T12:00:00Z`), {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    }),
  }));
  return (
    <ChartContainer
      config={config}
      className="aspect-auto h-40 w-full"
      role="img"
      aria-label={t("trend")}
    >
      <LineChart accessibilityLayer data={data} margin={{ left: 0, right: 8 }}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="label"
          tickLine={false}
          axisLine={false}
          interval="preserveStartEnd"
          minTickGap={24}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          width={32}
          domain={[50, 100]}
          tickFormatter={(v: number) => `${v}%`}
        />
        <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
        <Line
          dataKey="percent"
          name={t("presentLabel")}
          stroke="var(--color-rate)"
          strokeWidth={2}
          dot={false}
        />
      </LineChart>
    </ChartContainer>
  );
}
