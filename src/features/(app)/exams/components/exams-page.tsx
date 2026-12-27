import { ClipboardList, Lock } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { CardBoundary } from "@/components/(app)/card-boundary";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Link } from "@/i18n/navigation";
import { now } from "@/lib/mock/clock";
import {
  attentionItems,
  examSummary,
  listExams,
  myResults,
  performanceTrend,
} from "@/lib/mock/exams";
import {
  EXAMS_PERMISSIONS,
  UPCOMING_DAYS,
  type ExamFilters,
  type TrendGroup,
} from "@/lib/mock/exams-shared";

import {
  examHref,
  overviewHref,
  parseOverview,
  type Params,
} from "../lib/params";
import { getActor } from "../server/actor";
import { simulate } from "../server/simulate";

import { AttentionList } from "./attention-list";
import { ExamsActionsProvider } from "./exams-actions";
import { ExamsView } from "./exams-view";
import { HeaderActions } from "./header-actions";
import {
  ExamsLoading,
  ListSkeleton,
  PanelSkeleton,
  SummarySkeleton,
} from "./skeletons";
import { TrendChart } from "./trend-chart";

/** One async part of the page: its own error boundary, Suspense and skeleton. */
export function Part({
  fallback,
  children,
}: {
  fallback: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <CardBoundary>
      <Suspense fallback={fallback}>{children}</Suspense>
    </CardBoundary>
  );
}

export async function AccessDenied() {
  const t = await getTranslations("Exams.denied");
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Lock aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>{t("title")}</EmptyTitle>
        <EmptyDescription>{t("description")}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

/** The overview. The shell renders at once; every part below streams in on its own. */
export function ExamsPage({ searchParams }: { searchParams: Promise<Params> }) {
  return (
    <Suspense fallback={<ExamsLoading />}>
      <Host searchParams={searchParams} />
    </Suspense>
  );
}

async function Host({ searchParams }: { searchParams: Promise<Params> }) {
  const actor = getActor();
  if (actor.studentIds !== null) {
    if (!actor.can("exams.view_own_result")) return <AccessDenied />;
    return <OwnExams />;
  }
  if (!actor.can("exams.view")) return <AccessDenied />;
  const t = await getTranslations("Exams");
  const teacher = actor.role === "teacher";
  const parsed = parseOverview(await searchParams, now().date);
  return (
    <ExamsActionsProvider
      permissions={EXAMS_PERMISSIONS.filter((p) => actor.can(p))}
      createFromLink={parsed.create && actor.can("exams.create")}
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div className="grid gap-1">
            <h1 className="text-2xl font-semibold">
              {teacher ? t("myTitle") : t("title")}
            </h1>
            <p className="text-muted-foreground text-sm">
              {teacher ? t("myDescription") : t("description")}
            </p>
          </div>
          <HeaderActions filters={parsed.filters} />
        </header>
        <Part fallback={<SummarySkeleton />}>
          <Summary />
        </Part>
        <div className="grid gap-4 lg:grid-cols-2 [&>*]:min-w-0">
          <Part fallback={<PanelSkeleton />}>
            <Attention />
          </Part>
          <Part fallback={<PanelSkeleton />}>
            <Trend group={parsed.trend} />
          </Part>
        </div>
        <Part fallback={<ListSkeleton />}>
          <List filters={parsed.filters} teacher={teacher} />
        </Part>
      </div>
    </ExamsActionsProvider>
  );
}

async function Summary() {
  const scenario = await simulate();
  const actor = getActor();
  const [t, format] = await Promise.all([
    getTranslations("Exams.summary"),
    getFormatter(),
  ]);
  const s = scenario === "empty" ? null : examSummary(actor);
  const day = (iso: string) =>
    format.dateTime(new Date(`${iso}T12:00:00+05:00`), {
      day: "numeric",
      month: "short",
      timeZone: "Asia/Karachi",
    });
  const rate = (v: number) =>
    format.number(v, { style: "percent", maximumFractionDigits: 1 });
  const card = (
    title: string,
    value: React.ReactNode,
    note: React.ReactNode,
    href?: string,
  ) => (
    <Card>
      <CardHeader>
        <CardDescription>{title}</CardDescription>
        <CardTitle className="text-2xl tabular-nums">{value}</CardTitle>
      </CardHeader>
      <CardContent className="text-muted-foreground text-sm">
        {href ? (
          <Link href={href} className="underline-offset-4 hover:underline">
            {note}
          </Link>
        ) : (
          note
        )}
      </CardContent>
    </Card>
  );
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 [&>*]:min-w-0">
      {card(
        t("ready"),
        format.number(s?.ready ?? 0),
        t("readyNote"),
        overviewHref({ status: "ready" }),
      )}
      {card(
        t("pending"),
        format.number(s?.pending.sections ?? 0),
        t("pendingNote", {
          teachers: format.number(s?.pending.teachers ?? 0),
        }),
      )}
      {card(
        t("upcoming", { days: format.number(UPCOMING_DAYS) }),
        format.number(s?.upcoming.count ?? 0),
        s?.upcoming.next
          ? t("upcomingNext", {
              name: s.upcoming.next.name,
              date: day(s.upcoming.next.date),
            })
          : t("upcomingNone"),
        s?.upcoming.next ? examHref(s.upcoming.next.id) : undefined,
      )}
      {card(
        t("latest"),
        s?.latest ? rate(s.latest.rate) : "–",
        s?.latest
          ? t("latestNote", {
              name: s.latest.name,
              passed: format.number(s.latest.passed),
              appeared: format.number(s.latest.appeared),
            })
          : t("latestNone"),
        s?.latest ? examHref(s.latest.id, { tab: "analysis" }) : undefined,
      )}
    </div>
  );
}

async function Attention() {
  const scenario = await simulate();
  const items = scenario === "empty" ? [] : attentionItems(getActor());
  return <AttentionList items={items} />;
}

async function Trend({ group }: { group: TrendGroup }) {
  const scenario = await simulate();
  const trend =
    scenario === "empty"
      ? { points: [], change: null }
      : performanceTrend(getActor(), group);
  return <TrendChart trend={trend} group={group} />;
}

async function List({
  filters,
  teacher,
}: {
  filters: ExamFilters;
  teacher: boolean;
}) {
  const scenario = await simulate();
  const actor = getActor();
  const empty = scenario === "empty";
  const page = empty
    ? { rows: [], total: 0, page: 1, pages: 1, pageSize: filters.pageSize }
    : listExams(actor, filters);
  const hasAny =
    !empty &&
    listExams(actor, {
      ...filters,
      status: "all",
      type: "all",
      grade: null,
      q: "",
      term: "all",
      page: 1,
      pageSize: 10,
    }).total > 0;
  return (
    <ExamsView
      page={page}
      filters={filters}
      teacher={teacher}
      hasAny={hasAny}
    />
  );
}

/** A student or parent sees the published exams and their own result in each. */
async function OwnExams() {
  const scenario = await simulate();
  const [t, format] = await Promise.all([
    getTranslations("Exams"),
    getFormatter(),
  ]);
  const results = scenario === "empty" ? [] : myResults(getActor());
  const tr = await getTranslations("Exams.result");
  return (
    <div className="grid gap-4">
      <header className="grid gap-1">
        <h1 className="text-2xl font-semibold">{t("ownTitle")}</h1>
        <p className="text-muted-foreground text-sm">{t("ownDescription")}</p>
      </header>
      {results.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ClipboardList aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>{t("ownEmptyTitle")}</EmptyTitle>
            <EmptyDescription>{t("ownEmptyDescription")}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {results.map((r) => (
            <li key={`${r.exam.id}-${r.pupilId}`}>
              <Card>
                <CardHeader>
                  <CardTitle>
                    <Link
                      href={examHref(r.exam.id, { student: r.pupilId })}
                      className="underline-offset-4 hover:underline"
                    >
                      {r.exam.name}
                    </Link>
                  </CardTitle>
                  <CardDescription>
                    {r.pupilName} · {r.sectionLabel}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap items-center gap-3 text-sm">
                  <span className="text-xl font-semibold tabular-nums">
                    {format.number(r.percent / 100, {
                      style: "percent",
                      maximumFractionDigits: 1,
                    })}
                  </span>
                  <Badge variant="secondary">{r.grade}</Badge>
                  <span>{tr(r.result)}</span>
                  {r.positionSection !== null ? (
                    <span className="text-muted-foreground">
                      {t("position", {
                        position: format.number(r.positionSection),
                      })}
                    </span>
                  ) : null}
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
