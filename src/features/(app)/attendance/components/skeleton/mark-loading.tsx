import { ChartSkeleton, TableSkeleton } from "./skeletons";

/** The mark page as skeletons, for the route's loading.tsx. */
export function MarkLoading() {
  return (
    <div className="grid gap-4">
      <TableSkeleton />
      <ChartSkeleton />
    </div>
  );
}
