import {
  AttentionSkeleton,
  ChartSkeleton,
  ListSkeleton,
  SummarySkeleton,
} from "./skeletons";

/** The whole page as skeletons, for the route's loading.tsx. */
export function ClassesLoading() {
  return (
    <div className="grid gap-4">
      <SummarySkeleton />
      <div className="grid items-start gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ChartSkeleton />
        </div>
        <AttentionSkeleton />
      </div>
      <ListSkeleton />
    </div>
  );
}
