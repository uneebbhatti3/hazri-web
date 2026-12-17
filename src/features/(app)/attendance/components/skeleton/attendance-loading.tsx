import {
  ChartSkeleton,
  PanelSkeleton,
  SummarySkeleton,
  TableSkeleton,
} from "./skeletons";

/** The whole page as skeletons, for the route's loading.tsx. */
export function AttendanceLoading() {
  return (
    <div className="grid gap-4">
      <SummarySkeleton />
      <div className="grid items-start gap-4 xl:grid-cols-2">
        <PanelSkeleton />
        <PanelSkeleton />
      </div>
      <TableSkeleton />
      <div className="grid items-start gap-4 xl:grid-cols-2">
        <ChartSkeleton />
        <ChartSkeleton />
      </div>
    </div>
  );
}
