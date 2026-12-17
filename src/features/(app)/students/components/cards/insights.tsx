import { ChartColumn, UserMinus } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { CardBoundary } from "@/components/(app)/card-boundary";
import { CardEmpty } from "@/components/(app)/card-empty";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { getEnrolmentTrend, getWithdrawalReasons } from "@/lib/mock/students";

import { ChartSkeleton, ReasonsSkeleton } from "../skeleton/skeletons";

import { EnrolmentChartView } from "./enrolment-chart-view";
import { InsightsToggle } from "./insights-toggle";

async function Enrolment() {
  const [trend, t] = await Promise.all([
    getEnrolmentTrend(),
    getTranslations("Students.insights.enrolment"),
  ]);
  if (trend.admitted === 0 && trend.withdrawn === 0) {
    return (
      <CardEmpty
        title={t("title")}
        heading={t("emptyTitle")}
        description={t("emptyDescription")}
        icon={ChartColumn}
      />
    );
  }
  return <EnrolmentChartView {...trend} />;
}

async function Reasons() {
  const [reasons, t, format] = await Promise.all([
    getWithdrawalReasons(),
    getTranslations("Students.insights.reasons"),
    getFormatter(),
  ]);
  if (reasons.length === 0) {
    return (
      <CardEmpty
        title={t("title")}
        heading={t("emptyTitle")}
        description={t("emptyDescription")}
        icon={UserMinus}
      />
    );
  }
  const total = reasons.reduce((n, r) => n + r.count, 0);
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>{t("description", { count: total })}</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="grid gap-3">
          {reasons.map((r) => (
            <li key={r.reason} className="grid gap-1 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span>{t(`reasons.${r.reason}`)}</span>
                <span className="tabular-nums">
                  {format.number(r.count)} ·{" "}
                  {format.number(r.count / total, {
                    style: "percent",
                    maximumFractionDigits: 0,
                  })}
                </span>
              </div>
              <Progress
                value={(r.count / total) * 100}
                aria-label={t(`reasons.${r.reason}`)}
              />
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

/** Enrolment trend and why students leave, which the owner can hide. Each chart loads on its own. */
export function Insights() {
  return (
    <InsightsToggle>
      <div className="grid items-start gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <CardBoundary>
            <Suspense fallback={<ChartSkeleton />}>
              <Enrolment />
            </Suspense>
          </CardBoundary>
        </div>
        <div className="lg:col-span-2">
          <CardBoundary>
            <Suspense fallback={<ReasonsSkeleton />}>
              <Reasons />
            </Suspense>
          </CardBoundary>
        </div>
      </div>
    </InsightsToggle>
  );
}
