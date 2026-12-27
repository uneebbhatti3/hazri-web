"use client";

import { useDirection } from "@base-ui/react/direction-provider";
import { useFormatter, useTranslations } from "next-intl";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import {
  Card,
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

type Row = { id: string; name: string; students: number; capacity: number };

/** Students against seats for each class. A class over capacity is marked with "!" as well as by its bar. */
export function StrengthChartView({ classes }: { classes: readonly Row[] }) {
  const t = useTranslations("Classes.chart");
  const format = useFormatter();
  const rtl = useDirection() === "rtl";

  const data = classes.map((c) => ({
    ...c,
    over: c.students > c.capacity,
    // The axis label carries the over-capacity cue, so it does not rely on colour.
    label: c.students > c.capacity ? `${c.name} !` : c.name,
    free: Math.max(c.capacity - c.students, 0),
  }));
  const config = {
    students: { label: t("students"), color: "var(--primary)" },
    free: { label: t("free"), color: "var(--border)" },
  } satisfies ChartConfig;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>{t("description")}</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-2">
        <ChartContainer
          config={config}
          className="aspect-auto h-64 w-full"
          role="img"
          aria-label={t("label")}
        >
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
              width={36}
              orientation={rtl ? "right" : "left"}
              tickFormatter={(v: number) => format.number(v)}
            />
            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Bar dataKey="students" stackId="s" fill="var(--color-students)" />
            <Bar
              dataKey="free"
              stackId="s"
              fill="var(--color-free)"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ChartContainer>
        <p className="text-muted-foreground text-xs">{t("overNote")}</p>
        {/* The same numbers as text, for screen readers. */}
        <ul className="sr-only">
          {data.map((c) => (
            <li key={c.id}>
              {t("summaryItem", {
                name: c.name,
                students: format.number(c.students),
                capacity: format.number(c.capacity),
                over: c.over ? t("overWord") : "",
              })}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
