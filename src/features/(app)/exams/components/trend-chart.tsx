"use client";

import { useDirection } from "@base-ui/react/direction-provider";
import { useTranslations } from "next-intl";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";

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
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { WINGS, type Trend, type TrendGroup } from "@/lib/mock/exams-shared";

import { overviewHref } from "../lib/params";

import { Picker, useDates, useGo, useNumbers } from "./shared";

const pct = (v: number) => Math.round(v * 10) / 10;

/** Pass rate and average for each exam in order, with a wing filter. The same figures follow as text. */
export function TrendChart({
  trend,
  group,
}: {
  trend: Trend;
  group: TrendGroup;
}) {
  const t = useTranslations("Exams.trend");
  const tw = useTranslations("Exams.wings");
  const dates = useDates();
  const { n, signed } = useNumbers();
  const rtl = useDirection() === "rtl";
  const go = useGo(overviewHref);

  const data = trend.points.map((p) => ({
    ...p,
    passRate: pct(p.passRate),
    average: pct(p.average),
    label: p.name,
  }));
  const config = {
    passRate: { label: t("passRate"), color: "var(--primary)" },
    average: { label: t("average"), color: "var(--chart-2)" },
  } satisfies ChartConfig;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>{t("description")}</CardDescription>
        <CardAction>
          <Picker
            label={t("wing")}
            items={[
              { value: "all", label: tw("all") },
              ...WINGS.map((w) => ({ value: w, label: tw(w) })),
            ]}
            value={group}
            onChange={(v) => go({ trend: v === "all" ? null : v, page: null })}
          />
        </CardAction>
      </CardHeader>
      <CardContent className="grid gap-3">
        {data.length === 0 ? (
          <p className="text-muted-foreground text-sm">{t("empty")}</p>
        ) : (
          <>
            <ChartContainer
              config={config}
              className="aspect-auto h-64 w-full"
              role="img"
              aria-label={t("label")}
            >
              <LineChart accessibilityLayer data={data}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  reversed={rtl}
                  tickFormatter={(d: string) => dates.short(d)}
                />
                <YAxis
                  domain={[0, 100]}
                  tickLine={false}
                  axisLine={false}
                  width={36}
                  orientation={rtl ? "right" : "left"}
                  tickFormatter={(v: number) => n(v)}
                />
                <ChartTooltip
                  cursor={false}
                  content={
                    <ChartTooltipContent
                      labelFormatter={(_, p) =>
                        (p[0]?.payload as { name?: string })?.name ?? ""
                      }
                    />
                  }
                />
                <ChartLegend content={<ChartLegendContent />} />
                <Line
                  dataKey="passRate"
                  stroke="var(--color-passRate)"
                  strokeWidth={2}
                  dot
                />
                <Line
                  dataKey="average"
                  stroke="var(--color-average)"
                  strokeWidth={2}
                  strokeDasharray="5 4"
                  dot
                />
              </LineChart>
            </ChartContainer>
            {trend.change ? (
              <p className="text-sm">
                {t("change", {
                  passRate: signed(trend.change.passRate),
                  average: signed(trend.change.average),
                })}
              </p>
            ) : null}
            {/* The same numbers as text, for screen readers. */}
            <ul className="sr-only">
              {data.map((p) => (
                <li key={p.examId}>
                  {t("point", {
                    name: p.name,
                    date: dates.day(p.date),
                    passRate: n(p.passRate),
                    average: n(p.average),
                  })}
                </li>
              ))}
            </ul>
          </>
        )}
      </CardContent>
    </Card>
  );
}
