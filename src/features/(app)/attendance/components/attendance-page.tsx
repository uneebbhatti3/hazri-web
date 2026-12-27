import { Suspense } from "react";

import { CardBoundary } from "@/components/(app)/card-boundary";
import { can } from "@/config/permissions";

import { parseParams, scope, type Params } from "../lib/params";

import { AttendanceActionsProvider } from "./actions-provider";
import { AtRisk } from "./cards/at-risk";
import { NotMarked } from "./cards/not-marked";
import { Summary } from "./cards/summary";
import { Trend, Weekday } from "./cards/trend";
import { PageHeader } from "./page-header";
import { RegisterView } from "./register/register-view";
import { SectionsTable } from "./sections/sections-table";
import {
  ChartSkeleton,
  PanelSkeleton,
  RegisterSkeleton,
  SummarySkeleton,
  TableSkeleton,
} from "./skeleton/skeletons";
import { StudentView } from "./student-view";

/** One async part of the page: its own error boundary, Suspense and skeleton. */
function Part({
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

async function Content({ searchParams }: { searchParams: Promise<Params> }) {
  const p = parseParams(await searchParams);
  const wide = scope.role === "owner" || scope.role === "principal";
  const teacher = scope.role === "teacher";
  if (scope.role === "student" || scope.role === "parent") {
    return (
      <Part fallback={<TableSkeleton />}>
        <StudentView child={p.child} />
      </Part>
    );
  }
  return (
    <>
      <PageHeader
        date={p.date}
        today={p.today}
        view={p.view}
        switchable={wide}
      />
      {p.view === "register" ? (
        <Part fallback={<RegisterSkeleton />}>
          <RegisterView section={p.section} month={p.month} date={p.date} />
        </Part>
      ) : (
        <>
          <Part fallback={<SummarySkeleton />}>
            <Summary date={p.date} />
          </Part>
          <div className="grid items-start gap-4 xl:grid-cols-2">
            <Part fallback={<PanelSkeleton />}>
              <NotMarked date={p.date} />
            </Part>
            <Part fallback={<PanelSkeleton />}>
              <AtRisk date={p.date} range={p.filters.range} />
            </Part>
          </div>
          <Part fallback={<TableSkeleton />}>
            <SectionsTable
              date={p.date}
              filters={p.filters}
              teacher={teacher}
            />
          </Part>
          <div id="trend" className="grid items-start gap-4 xl:grid-cols-2">
            <Part fallback={<ChartSkeleton />}>
              <Trend date={p.date} range={p.filters.range} />
            </Part>
            <Part fallback={<ChartSkeleton />}>
              <Weekday date={p.date} range={p.filters.range} />
            </Part>
          </div>
        </>
      )}
    </>
  );
}

/** The attendance page. The shell renders at once; every part streams in on its own. */
export function AttendancePage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  return (
    <AttendanceActionsProvider
      permissions={{
        mark: can("attendance.mark"),
        export: can("attendance.export"),
      }}
      today={parseParams({}).today}
    >
      <div className="grid gap-4">
        <Suspense fallback={<SummarySkeleton />}>
          <Content searchParams={searchParams} />
        </Suspense>
      </div>
    </AttendanceActionsProvider>
  );
}
