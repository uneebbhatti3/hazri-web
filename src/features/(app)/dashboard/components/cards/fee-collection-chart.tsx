"use client";

import { useDirection } from "@base-ui/react/direction-provider";
import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  type ChartConfig,
} from "@/components/ui/chart";

type FeeMonth = {
  year: number;
  month: number;
  billedPaisa: number | null;
  collectedPaisa: number | null;
  outstandingPaisa: number | null;
  monthToDate: boolean;
};
type FeeYear = { id: string; months: readonly FeeMonth[] };

const rupees = (paisa: number | null) =>
  paisa === null ? null : Math.trunc(paisa / 100);

/** Round axis ticks (0, 500K, 1M, ...) with at most five steps above zero. */
function niceTicks(max: number) {
  const steps = [
    50_000, 100_000, 250_000, 500_000, 1_000_000, 2_500_000, 5_000_000,
  ];
  const step = steps.find((s) => max / s <= 5) ?? steps[steps.length - 1]!;
  const top = Math.max(step, Math.ceil(max / step) * step);
  return Array.from({ length: top / step + 1 }, (_, i) => i * step);
}

/** Collected and outstanding fees per month of an academic year, stacked to the month's billed total. */
export function FeeCollectionChart({
  years,
  current,
  viewAll,
}: {
  years: readonly FeeYear[];
  current: string;
  viewAll: React.ReactNode;
}) {
  const t = useTranslations("Dashboard.feeChart");
  const tDashboard = useTranslations("Dashboard");
  const format = useFormatter();
  const rtl = useDirection() === "rtl";
  const [yearId, setYearId] = useState(current);
  const year = years.find((y) => y.id === yearId) ?? years[0]!;

  const money = (amount: number) =>
    tDashboard("money", { amount: format.number(amount) });
  const monthName = (m: FeeMonth, style: "short" | "long") =>
    format.dateTime(new Date(Date.UTC(m.year, m.month - 1, 15)), {
      month: style,
      timeZone: "UTC",
    });

  const data = year.months.map((m) => ({
    key: `${m.year}-${m.month}`,
    label: m.monthToDate ? `${monthName(m, "short")}*` : monthName(m, "short"),
    month: m,
    collected: rupees(m.collectedPaisa),
    outstanding: rupees(m.outstandingPaisa),
  }));
  const billed = data.map((d) => (d.collected ?? 0) + (d.outstanding ?? 0));
  const collected = data.reduce((n, d) => n + (d.collected ?? 0), 0);
  const total = billed.reduce((n, b) => n + b, 0);
  const ticks = niceTicks(Math.max(...billed));
  const mtd = year.months.find((m) => m.monthToDate);
  const first = year.months[0]!;
  const last = year.months[year.months.length - 1]!;
  const monthYear = (m: FeeMonth) =>
    format.dateTime(new Date(Date.UTC(m.year, m.month - 1, 15)), {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });

  const config = {
    collected: { label: t("collected"), color: "var(--primary)" },
    outstanding: { label: t("outstanding"), color: "var(--danger)" },
  } satisfies ChartConfig;

  function renderTooltip({
    active,
    label,
  }: TooltipContentProps<TooltipValueType, string | number>) {
    const d = data.find((x) => x.label === label);
    if (!active || !d || d.collected === null || d.outstanding === null) {
      return null;
    }
    const sum = d.collected + d.outstanding;
    return (
      <div className="bg-background ring-foreground/10 grid min-w-48 gap-1.5 rounded-lg px-3 py-2 text-xs shadow-md ring-1">
        <p className="font-medium">
          {monthYear(d.month)}
          {d.month.monthToDate && (
            <span className="text-muted-foreground font-normal">
              {" "}
              · {t("monthToDate")}
            </span>
          )}
        </p>
        {(["collected", "outstanding"] as const).map((k) => (
          <p key={k} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="size-2.5 shrink-0 rounded-xs"
              style={{ background: `var(--color-${k})` }}
            />
            <span className="text-muted-foreground">{t(k)}</span>
            <span className="ms-auto font-medium tabular-nums">
              {money(d[k] ?? 0)}
            </span>
          </p>
        ))}
        <p className="flex items-center gap-2 border-t pt-1.5">
          <span className="text-muted-foreground">{t("collectionRate")}</span>
          <span className="ms-auto font-medium tabular-nums">
            {format.number(sum ? d.collected / sum : 0, {
              style: "percent",
              maximumFractionDigits: 1,
            })}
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
          {t("description", { from: monthYear(first), to: monthYear(last) })}
        </CardDescription>
        <CardAction className="flex items-center gap-3">
          <Select value={yearId} onValueChange={(id) => id && setYearId(id)}>
            <SelectTrigger size="sm" aria-label={t("year")}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {years.map((y) => (
                <SelectItem key={y.id} value={y.id}>
                  {y.id}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {viewAll}
        </CardAction>
        <p className="pt-2 text-2xl font-semibold tabular-nums">
          {money(collected)}
        </p>
        <p className="text-muted-foreground text-xs">
          {t("rate", {
            rate: format.number(total ? collected / total : 0, {
              style: "percent",
              maximumFractionDigits: 1,
            }),
          })}
        </p>
      </CardHeader>
      <CardContent className="grid gap-2">
        <ChartContainer config={config} className="aspect-auto h-64 w-full">
          <BarChart
            accessibilityLayer
            data={data}
            margin={{ left: 0, right: 0 }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              interval={0}
              reversed={rtl}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={48}
              ticks={ticks}
              domain={[0, ticks[ticks.length - 1]!]}
              orientation={rtl ? "right" : "left"}
              tickFormatter={(value: number) =>
                format.number(value, { notation: "compact" })
              }
            />
            <ChartTooltip cursor={false} content={renderTooltip} />
            <ChartLegend content={<ChartLegendContent />} />
            <Bar
              dataKey="collected"
              stackId="fees"
              fill="var(--color-collected)"
            >
              {data.map((d) => (
                <Cell key={d.key} fillOpacity={d.month.monthToDate ? 0.6 : 1} />
              ))}
            </Bar>
            <Bar
              dataKey="outstanding"
              stackId="fees"
              fill="var(--color-outstanding)"
              radius={[4, 4, 0, 0]}
            >
              {data.map((d) => (
                <Cell key={d.key} fillOpacity={d.month.monthToDate ? 0.6 : 1} />
              ))}
            </Bar>
          </BarChart>
        </ChartContainer>
        {mtd && (
          <p className="text-muted-foreground text-xs">
            {t("mtdNote", { month: monthName(mtd, "long") })}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
