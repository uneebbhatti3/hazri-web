import { CalendarOff, CircleCheck } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { getCoverageToday, getTodaySummary } from "@/lib/mock/timetable";

import { simulate } from "../../lib/simulate";
import { parseParams, timetableHref, type Params } from "../../lib/params";
import { BlankState } from "../blank-state";

import { CoverageList } from "./coverage-list";

/** Every period today whose teacher is away: who covers it, and a two-click fix when nobody does. */
export async function CoveragePanel({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const forced = await simulate("coverage");
  const [{ uncovered: onlyUncovered }, loaded, summary, t] = await Promise.all([
    searchParams.then(parseParams),
    getCoverageToday(),
    getTodaySummary(),
    getTranslations("Timetable.coverage"),
  ]);
  const rows = forced ? [] : loaded;
  const shown = onlyUncovered ? rows.filter((r) => !r.substituteId) : rows;
  const open = rows.filter((r) => !r.substituteId).length;

  return (
    <Card id="coverage">
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>
          {t("description", { total: rows.length, open })}
        </CardDescription>
        <CardAction>
          <Button
            variant={onlyUncovered ? "default" : "outline"}
            size="sm"
            aria-pressed={onlyUncovered}
            render={
              <Link
                href={
                  timetableHref({ uncovered: onlyUncovered ? null : "1" }) +
                  "#coverage"
                }
                scroll={false}
              />
            }
          >
            {t("uncoveredOnly")}
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        {summary.phase === "nonSchoolDay" ? (
          <BlankState
            icon={CalendarOff}
            heading={t("noClassesTitle")}
            description={t("noClassesDescription")}
          />
        ) : shown.length === 0 ? (
          <BlankState
            icon={CircleCheck}
            heading={t("allCoveredTitle")}
            description={t("allCoveredDescription")}
          />
        ) : (
          <CoverageList rows={shown} />
        )}
      </CardContent>
    </Card>
  );
}
