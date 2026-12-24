import { CalendarOff, CalendarX, GraduationCap, UserX } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import { getTerm } from "@/lib/mock/classes";
import { getBranding } from "@/lib/mock/school-profile";
import {
  getSectionBoard,
  getSectionSummary,
  getTeacherBoard,
  getTeacherSummary,
  getTodayBoard,
  getTodaySummary,
} from "@/lib/mock/timetable";
import type { Day, IssueKind } from "@/lib/mock/timetable-shared";

import { BlankState } from "../blank-state";
import { simulate } from "../../lib/simulate";
import { formatDay } from "../../lib/format";

import { Grid } from "./grid";
import { AddFirstPeriod } from "./slot-button";
import { SubjectCoverage } from "./subject-coverage";

/** Shown only when printing: school, what is printed, and the term. */
export async function PrintHeader({ title }: { title: string }) {
  const [{ year, term }, t, format, school] = await Promise.all([
    getTerm(),
    getTranslations("Timetable"),
    getFormatter(),
    getBranding(),
  ]);
  return (
    <div className="hidden pb-2 print:block">
      <p className="text-lg font-semibold">{school.name}</p>
      <p className="text-sm">
        {title} · {t("term", { year, term: format.number(term) })}
      </p>
    </div>
  );
}

export async function TodayView({
  highlight,
}: {
  highlight: IssueKind | null;
}) {
  const forced = await simulate("board");
  const [board, summary, t] = await Promise.all([
    getTodayBoard(),
    getTodaySummary(),
    getTranslations("Timetable.board"),
  ]);
  if (forced) {
    return (
      <BlankState
        icon={CalendarOff}
        heading={t("noClassesToday")}
        description={t("noClassesTodayDescription")}
      />
    );
  }
  if (!board) {
    return summary.phase === "nonSchoolDay" ? (
      <BlankState
        icon={CalendarOff}
        heading={t("noClassesToday")}
        description={t("noClassesTodayDescription")}
      />
    ) : (
      <BlankState
        icon={GraduationCap}
        heading={t("noSectionsTitle")}
        description={t("noSectionsDescription")}
      />
    );
  }
  return (
    <Grid board={board} mode="today" activeDay={null} highlight={highlight} />
  );
}

export async function SectionView({
  id,
  day,
  highlight,
}: {
  id: string | null;
  day: Day | null;
  highlight: IssueKind | null;
}) {
  const forced = await simulate("board");
  const t = await getTranslations("Timetable.board");
  if (forced) {
    return (
      <BlankState
        icon={CalendarX}
        heading={t("noTimetableTitle")}
        description={t("noTimetableDescription")}
      />
    );
  }
  const [board, summary, today] = id
    ? await Promise.all([
        getSectionBoard(id),
        getSectionSummary(id),
        getTodaySummary(),
      ])
    : [null, null, null];
  if (!id || !board || !summary) {
    return (
      <BlankState
        icon={GraduationCap}
        heading={t("noSectionsTitle")}
        description={t("noSectionsDescription")}
      />
    );
  }
  const format = await getFormatter();
  return (
    <div className="grid gap-4">
      <PrintHeader title={board.title} />
      <dl className="text-muted-foreground flex flex-wrap gap-x-6 gap-y-1 text-sm">
        <div className="flex gap-1">
          <dt>{t("classTeacher")}:</dt>
          <dd className="text-foreground font-medium">
            {summary.teacherName ?? t("noTeacher")}
          </dd>
        </div>
        <div className="flex gap-1">
          <dt>{t("room")}:</dt>
          <dd className="text-foreground font-medium">{summary.room || "—"}</dd>
        </div>
        <div className="flex gap-1">
          <dt>{t("students")}:</dt>
          <dd className="text-foreground font-medium tabular-nums">
            {format.number(summary.strength)}
          </dd>
        </div>
      </dl>
      {summary.hasTimetable ? (
        <>
          <Grid
            board={board}
            mode="week"
            activeDay={day ?? today?.day ?? "mon"}
            highlight={highlight}
          />
          <SubjectCoverage summary={summary} />
        </>
      ) : (
        <BlankState
          icon={CalendarX}
          heading={t("noTimetableTitle")}
          description={t("noTimetableDescription")}
        >
          <AddFirstPeriod sectionId={id} label={summary.label} />
        </BlankState>
      )}
    </div>
  );
}

export async function TeacherView({
  id,
  day,
  highlight,
}: {
  id: string | null;
  day: Day | null;
  highlight: IssueKind | null;
}) {
  const forced = await simulate("board");
  const t = await getTranslations("Timetable.board");
  if (forced) {
    return (
      <BlankState
        icon={CalendarX}
        heading={t("noPeriodsTitle")}
        description={t("noPeriodsDescription")}
      />
    );
  }
  const [board, summary, today] = id
    ? await Promise.all([
        getTeacherBoard(id),
        getTeacherSummary(id),
        getTodaySummary(),
      ])
    : [null, null, null];
  if (!id || !board || !summary) {
    return (
      <BlankState
        icon={UserX}
        heading={t("noTeacherTitle")}
        description={t("noTeacherDescription")}
      />
    );
  }
  const format = await getFormatter();
  const n = (v: number) => format.number(v);
  const load =
    summary.periods > summary.max
      ? "over"
      : summary.periods < summary.min
        ? "under"
        : "ok";
  return (
    <div className="grid gap-4">
      <PrintHeader title={board.title} />
      <dl className="text-muted-foreground flex flex-wrap gap-x-6 gap-y-1 text-sm">
        <div className="flex gap-1">
          <dt>{t("periodsWeek")}:</dt>
          <dd className="text-foreground font-medium tabular-nums">
            {t("periodsOf", {
              n: n(summary.periods),
              min: n(summary.min),
              max: n(summary.max),
            })}
            {load !== "ok"
              ? ` · ${t(load === "over" ? "overLimit" : "underMinimum")}`
              : ""}
          </dd>
        </div>
        <div className="flex gap-1">
          <dt>{t("freePeriods")}:</dt>
          <dd className="text-foreground font-medium tabular-nums">
            {n(summary.free)}
          </dd>
        </div>
        <div className="flex gap-1">
          <dt>{t("sectionsTaught")}:</dt>
          <dd className="text-foreground font-medium tabular-nums">
            {n(summary.sections)}
          </dd>
        </div>
        {summary.classTeacherOf ? (
          <div className="flex gap-1">
            <dt>{t("classTeacherOf")}:</dt>
            <dd className="text-foreground font-medium">
              {summary.classTeacherOf}
            </dd>
          </div>
        ) : null}
        <div className="flex gap-1">
          <dt>{t("today")}:</dt>
          <dd className="text-foreground font-medium">
            {t(`status.${summary.today}`)}
          </dd>
        </div>
      </dl>
      {summary.periods === 0 ? (
        <BlankState
          icon={CalendarX}
          heading={t("noPeriodsTitle")}
          description={t("noPeriodsDescription")}
        />
      ) : (
        <Grid
          board={board}
          mode="week"
          activeDay={day ?? today?.day ?? "mon"}
          highlight={highlight}
        />
      )}
    </div>
  );
}

export { formatDay };
