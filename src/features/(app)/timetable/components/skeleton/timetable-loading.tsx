import {
  BoardCardSkeleton,
  CoverageSkeleton,
  HealthSkeleton,
  StripSkeleton,
  WorkloadSkeleton,
} from "./skeletons";

/** The whole page as skeletons, for the route's loading.tsx. */
export function TimetableLoading() {
  return (
    <div className="grid gap-4">
      <StripSkeleton />
      <div className="grid items-start gap-4 xl:grid-cols-5">
        <div className="xl:col-span-3">
          <CoverageSkeleton />
        </div>
        <div className="xl:col-span-2">
          <HealthSkeleton />
        </div>
      </div>
      <BoardCardSkeleton />
      <WorkloadSkeleton />
    </div>
  );
}
