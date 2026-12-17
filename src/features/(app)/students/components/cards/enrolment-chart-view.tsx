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

type Row = { year: number; month: number; admitted: number; withdrawn: number };

/** Admitted against withdrawn for each month of the academic year, with the net change in words. */
export function EnrolmentChartView({
  rows,
  admitted,
  withdrawn,
  net,
}: {
  rows: Row[];
  admitted: number;
  withdrawn: number;
  net: number;
}) {
  const t = useTranslations("Students.insights.enrolment");
  const format = useFormatter();
  const rtl = useDirection() === "rtl";
  const data = rows.map((r) => ({
    ...r,
    label: format.dateTime(new Date(Date.UTC(r.year, r.month - 1, 15)), {
      month: "short",
      timeZone: "UTC",
    }),
  }));
  const config = {
    admitted: { label: t("admitted"), color: "var(--primary)" },
    withdrawn: { label: t("withdrawn"), color: "var(--danger)" },
  } satisfies ChartConfig;
  const n = (v: number) => format.number(v);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>
          {t("net", {
            admitted: n(admitted),
            withdrawn: n(withdrawn),
            net: format.number(net, { signDisplay: "exceptZero" }),
          })}
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-2">
        <ChartContainer
          config={config}
          className="aspect-auto h-56 w-full"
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
              reversed={rtl}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={32}
              orientation={rtl ? "right" : "left"}
              allowDecimals={false}
            />
            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Bar
              dataKey="admitted"
              fill="var(--color-admitted)"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="withdrawn"
              fill="var(--color-withdrawn)"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ChartContainer>
        <ul className="sr-only">
          {data.map((r) => (
            <li key={`${r.year}-${r.month}`}>
              {t("summaryItem", {
                month: r.label,
                admitted: r.admitted,
                withdrawn: r.withdrawn,
              })}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
