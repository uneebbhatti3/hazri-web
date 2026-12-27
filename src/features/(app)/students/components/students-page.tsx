import { Suspense } from "react";

import { CardBoundary } from "@/components/(app)/card-boundary";
import { can } from "@/config/permissions";

import type { Params } from "../lib/params";

import { StudentsActionsProvider } from "./actions-provider";
import { Insights } from "./cards/insights";
import { Summary } from "./cards/summary";
import { StudentsTable } from "./list/students-table";
import { PageHeader } from "./page-header";
import { ListSkeleton, SummarySkeleton } from "./skeleton/skeletons";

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

/** Permissions the client parts need. */
export const studentsPermissions = () => ({
  create: can("students.create"),
  update: can("students.update"),
  changeSection: can("students.change_section"),
  withdraw: can("students.withdraw"),
  viewFees: can("students.view_fees"),
  viewContact: can("students.view_guardian_contact"),
});

/** The students list. The shell renders at once; every part below streams in on its own. */
export function StudentsPage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  return (
    <StudentsActionsProvider permissions={studentsPermissions()}>
      <div className="grid gap-4">
        <PageHeader />
        <Part fallback={<SummarySkeleton />}>
          <Summary />
        </Part>
        {can("students.view_fees") ? <Insights /> : null}
        <Part fallback={<ListSkeleton />}>
          <StudentsTable searchParams={searchParams} />
        </Part>
      </div>
    </StudentsActionsProvider>
  );
}
