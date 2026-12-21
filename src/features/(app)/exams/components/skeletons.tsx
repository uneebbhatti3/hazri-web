import { Skeleton } from "@/components/ui/skeleton";

export function SummarySkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }, (_, i) => (
        <Skeleton key={i} className="h-28" />
      ))}
    </div>
  );
}

export function PanelSkeleton() {
  return <Skeleton className="h-64 w-full" />;
}

export function RowsSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div className="grid gap-2">
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className="h-12 w-full" />
      ))}
    </div>
  );
}

export function ListSkeleton() {
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap gap-2">
        <Skeleton className="h-9 w-full sm:w-64" />
        <Skeleton className="h-9 w-32" />
        <Skeleton className="h-9 w-32" />
        <Skeleton className="h-9 w-32" />
      </div>
      <RowsSkeleton />
    </div>
  );
}

/** The whole overview as skeletons, for the route's loading.tsx. */
export function ExamsLoading() {
  return (
    <div className="grid gap-4" aria-busy="true">
      <Skeleton className="h-14 w-72" />
      <SummarySkeleton />
      <div className="grid gap-4 lg:grid-cols-2">
        <PanelSkeleton />
        <PanelSkeleton />
      </div>
      <ListSkeleton />
    </div>
  );
}

/** The whole workspace as skeletons, for the route's loading.tsx. */
export function ExamLoading() {
  return (
    <div className="grid gap-4" aria-busy="true">
      <Skeleton className="h-5 w-64" />
      <Skeleton className="h-14 w-96 max-w-full" />
      <Skeleton className="h-10 w-full max-w-md" />
      <RowsSkeleton />
    </div>
  );
}
