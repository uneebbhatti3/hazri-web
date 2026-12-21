import {
  CircleCheck,
  FilePen,
  Send,
  type LucideIcon,
  BookOpenCheck,
} from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CardEmpty } from "@/components/(app)/card-empty";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

import { getExams } from "../../data/queries";
import { simulate } from "../../data/simulate";
import type { ResultStatus } from "@/lib/mock/school";
import { ViewAll } from "../view-all";

const STATUS: Record<ResultStatus, { icon: LucideIcon; tone: string }> = {
  draft: { icon: FilePen, tone: "text-muted-foreground" },
  ready: { icon: Send, tone: "text-warning" },
  published: { icon: CircleCheck, tone: "text-success" },
};

/** Recent and upcoming exams with their results status, and the latest published pass rate. */
export async function Exams() {
  const forced = await simulate("exams");
  const [exams, t, format] = await Promise.all([
    getExams(),
    getTranslations("Dashboard.exams"),
    getFormatter(),
  ]);
  const classes = ([from, to]: readonly [number, number]) =>
    from === to
      ? t("gradeOne", { grade: format.number(from) })
      : t("gradeRange", { from: format.number(from), to: format.number(to) });
  const latest = exams
    .filter((e) => e.status === "published" && e.appeared)
    .sort((a, b) => (a.date < b.date ? 1 : -1))[0];
  const sorted = [...exams].sort((a, b) => (a.date < b.date ? 1 : -1));

  if (forced || exams.length === 0) {
    return (
      <CardEmpty
        title={t("title")}
        heading={t("emptyTitle")}
        description={t("emptyDescription")}
        icon={BookOpenCheck}
      />
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>{t("description")}</CardDescription>
        <CardAction>
          <ViewAll href="/exams" permission="exams.view" />
        </CardAction>
      </CardHeader>
      <CardContent className="grid gap-4">
        {latest?.appeared && latest.passed !== undefined && (
          <Link
            href={`/exams/${latest.id}?tab=analysis`}
            className="bg-primary-soft focus-visible:ring-ring block rounded-lg p-3 focus-visible:ring-2 focus-visible:outline-none"
          >
            <p className="text-muted-foreground text-xs">{t("latest")}</p>
            <p className="text-xl font-semibold tabular-nums">
              {t("passRate", {
                rate: format.number(latest.passed / latest.appeared, {
                  style: "percent",
                  maximumFractionDigits: 1,
                }),
              })}
            </p>
            <p className="text-muted-foreground text-xs">
              {t("passDetail", {
                passed: format.number(latest.passed),
                appeared: format.number(latest.appeared),
                name: latest.name,
                classes: classes(latest.grades),
              })}
            </p>
          </Link>
        )}
        <ul className="divide-border grid divide-y">
          {sorted.map((e) => {
            const { icon: Icon, tone } = STATUS[e.status];
            return (
              <li
                key={e.id}
                className="flex items-start justify-between gap-3 py-2 text-sm"
              >
                <div>
                  <Link
                    href={`/exams/${e.id}`}
                    className="font-medium underline-offset-4 hover:underline"
                  >
                    {e.name}
                  </Link>
                  <div className="text-muted-foreground text-xs">
                    {classes(e.grades)} ·{" "}
                    <time dateTime={e.date}>
                      {format.dateTime(new Date(`${e.date}T12:00:00Z`), {
                        day: "numeric",
                        month: "short",
                        timeZone: "UTC",
                      })}
                    </time>
                  </div>
                </div>
                <span
                  className={cn(
                    "flex shrink-0 items-center gap-1 text-xs font-medium",
                    tone,
                  )}
                >
                  <Icon aria-hidden="true" className="size-3.5" />
                  {t(`status.${e.status}`)}
                </span>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}
