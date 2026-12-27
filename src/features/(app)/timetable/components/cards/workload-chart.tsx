"use client";

import { useDirection } from "@base-ui/react/direction-provider";
import { useFormatter, useTranslations } from "next-intl";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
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
import { Link, useRouter } from "@/i18n/navigation";

import { timetableHref } from "../../lib/params";

type Row = {
  teacherId: string;
  name: string;
  periods: number;
  status: "over" | "under" | "ok";
};

const MARK = { over: " ▲", under: " ▼", ok: "" } as const;

/** Periods a week per teacher as horizontal bars, with the limits as lines. Over and under are marked in text too. */
export function WorkloadChart({
  rows,
  total,
  min,
  max,
  showingAll,
}: {
  rows: Row[];
  total: number;
  min: number;
  max: number;
  showingAll: boolean;
}) {
  const t = useTranslations("Timetable.workload");
  const format = useFormatter();
  const router = useRouter();
  const rtl = useDirection() === "rtl";
  const data = rows.map((r) => ({ ...r, label: `${r.name}${MARK[r.status]}` }));
  const config = {
    periods: { label: t("periods"), color: "var(--primary)" },
  } satisfies ChartConfig;
  const fill = {
    over: "var(--danger)",
    under: "var(--warning)",
    ok: "var(--primary)",
  } as const;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>{t("description", { min, max })}</CardDescription>
        {total > 10 ? (
          <CardAction>
            <Button
              variant="outline"
              size="sm"
              render={
                <Link
                  href={
                    timetableHref({ all: showingAll ? null : "1" }) +
                    "#workload"
                  }
                  scroll={false}
                />
              }
            >
              {showingAll ? t("showTop") : t("showAll", { total })}
            </Button>
          </CardAction>
        ) : null}
      </CardHeader>
      <CardContent className="grid gap-2" id="workload">
        <ChartContainer
          config={config}
          className="aspect-auto w-full"
          style={{ height: Math.max(data.length * 30 + 40, 160) }}
          role="img"
          aria-label={t("label")}
        >
          <BarChart
            accessibilityLayer
            layout="vertical"
            data={data}
            margin={{ left: 0, right: 16 }}
          >
            <CartesianGrid horizontal={false} />
            <XAxis
              type="number"
              domain={[0, Math.max(max + 6, ...rows.map((r) => r.periods + 2))]}
              tickLine={false}
              axisLine={false}
              reversed={rtl}
            />
            <YAxis
              type="category"
              dataKey="label"
              width={150}
              tickLine={false}
              axisLine={false}
              orientation={rtl ? "right" : "left"}
            />
            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
            <ReferenceLine
              x={min}
              stroke="var(--warning)"
              strokeDasharray="4 4"
              label={{
                value: t("minLabel", { n: min }),
                position: "top",
                fontSize: 11,
              }}
            />
            <ReferenceLine
              x={max}
              stroke="var(--danger)"
              strokeDasharray="4 4"
              label={{
                value: t("maxLabel", { n: max }),
                position: "top",
                fontSize: 11,
              }}
            />
            <Bar
              dataKey="periods"
              radius={4}
              cursor="pointer"
              onClick={(d: unknown) => {
                const id = (d as { teacherId?: string }).teacherId;
                if (id)
                  router.push(
                    timetableHref({ view: "teacher", teacher: id }) + "#board",
                    { scroll: false },
                  );
              }}
            >
              {data.map((r) => (
                <Cell key={r.teacherId} fill={fill[r.status]} />
              ))}
            </Bar>
          </BarChart>
        </ChartContainer>
        <p className="text-muted-foreground text-xs">{t("legend")}</p>
        <ul className="sr-only">
          {rows.map((r) => (
            <li key={r.teacherId}>
              {t("summaryItem", {
                name: r.name,
                periods: format.number(r.periods),
                status: r.status === "ok" ? "" : t(r.status),
              })}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
