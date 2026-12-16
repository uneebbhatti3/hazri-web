import { Suspense } from "react";

import { CardBoundary } from "@/components/(app)/card-boundary";
import { can } from "@/config/permissions";

import { parseParams, type Params } from "../lib/params";

import { TimetableActionsProvider } from "./actions-provider";
import { BoardSection } from "./board/board-section";
import { CoveragePanel } from "./cards/coverage-panel";
import { HealthPanel } from "./cards/health-panel";
import { TodayStrip } from "./cards/today-strip";
import { Workload } from "./cards/workload";
import { PageHeader } from "./page-header";
import {
  BoardCardSkeleton,
  CoverageSkeleton,
  HealthSkeleton,
  StripSkeleton,
  WorkloadSkeleton,
} from "./skeleton/skeletons";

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

/** The timetable page. The shell renders at once; every part below streams in on its own. */
export function TimetablePage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  // A teacher, student or parent gets the board alone, locked to their own view.
  const locked = parseParams({}).lock !== null;
  return (
    <TimetableActionsProvider
      permissions={{
        editSlots: can("timetable.edit_slots"),
        assignSubstitute: can("timetable.assign_substitute"),
        manageTimings: can("timetable.manage_timings"),
      }}
    >
      <div className="grid gap-4">
        <PageHeader showExport />
        {locked ? null : (
          <>
            <Part fallback={<StripSkeleton />}>
              <TodayStrip />
            </Part>
            <div className="grid items-start gap-4 xl:grid-cols-5">
              <div className="xl:col-span-3">
                <Part fallback={<CoverageSkeleton />}>
                  <CoveragePanel searchParams={searchParams} />
                </Part>
              </div>
              <div className="xl:col-span-2">
                <Part fallback={<HealthSkeleton />}>
                  <HealthPanel />
                </Part>
              </div>
            </div>
          </>
        )}
        <Part fallback={<BoardCardSkeleton />}>
          <BoardSection searchParams={searchParams} />
        </Part>
        {locked ? null : (
          <Part fallback={<WorkloadSkeleton />}>
            <Workload searchParams={searchParams} />
          </Part>
        )}
      </div>
    </TimetableActionsProvider>
  );
}
