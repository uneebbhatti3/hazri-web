import { Suspense } from "react";

import { CardBoundary } from "@/components/(app)/card-boundary";
import { can } from "@/config/permissions";

import type { Params } from "../lib/filters";

import { ClassesActionsProvider } from "./actions-provider";
import { Attention } from "./cards/attention";
import { StrengthChart } from "./cards/strength-chart";
import { Summary } from "./cards/summary";
import { ClassesList } from "./list/classes-list";
import { PageHeader } from "./page-header";
import { SectionSheet } from "./sheet/section-sheet";
import {
  AttentionSkeleton,
  ChartSkeleton,
  ListSkeleton,
  SummarySkeleton,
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

/** The classes and sections page. The shell renders at once; every part below streams in on its own. */
export function ClassesPage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  return (
    <ClassesActionsProvider
      permissions={{
        manageClasses: can("classes.manage"),
        manageSections: can("sections.manage"),
        assignTeacher: can("sections.assign_teacher"),
      }}
    >
      <div className="grid gap-4">
        <PageHeader />
        <Part fallback={<SummarySkeleton />}>
          <Summary />
        </Part>
        <div className="grid items-start gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Part fallback={<ChartSkeleton />}>
              <StrengthChart />
            </Part>
          </div>
          <Part fallback={<AttentionSkeleton />}>
            <Attention />
          </Part>
        </div>
        <Part fallback={<ListSkeleton />}>
          <ClassesList searchParams={searchParams} />
        </Part>
        <Suspense fallback={null}>
          <SectionSheet searchParams={searchParams} />
        </Suspense>
      </div>
    </ClassesActionsProvider>
  );
}
