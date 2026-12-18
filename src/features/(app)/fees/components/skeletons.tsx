import { Skeleton } from "@/components/ui/skeleton";

export function SummarySkeleton() {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Skeleton className="h-44 lg:col-span-2" />
      <Skeleton className="h-44" />
    </div>
  );
}

function ToolbarSkeleton() {
  return (
    <div className="flex flex-wrap gap-2">
      <Skeleton className="h-9 w-full sm:w-64" />
      <Skeleton className="h-9 w-32" />
      <Skeleton className="h-9 w-32" />
      <Skeleton className="h-9 w-32" />
    </div>
  );
}

function RowsSkeleton() {
  return (
    <div className="grid gap-2">
      {Array.from({ length: 8 }, (_, i) => (
        <Skeleton key={i} className="h-12 w-full" />
      ))}
    </div>
  );
}

export function ChallansListSkeleton() {
  return (
    <div className="grid gap-3">
      <ToolbarSkeleton />
      <RowsSkeleton />
    </div>
  );
}

/** The whole Challans page as skeletons, for the route's loading.tsx. */
export function ChallansLoading() {
  return (
    <div className="grid gap-4">
      <Skeleton className="h-14 w-72" />
      <SummarySkeleton />
      <ChallansListSkeleton />
    </div>
  );
}

export function ReceiptsSummarySkeleton() {
  return <Skeleton className="h-32 w-full" />;
}

/** The whole Receipts page as skeletons, for the route's loading.tsx. */
export function ReceiptsLoading() {
  return (
    <div className="grid gap-4">
      <Skeleton className="h-14 w-72" />
      <ReceiptsSummarySkeleton />
      <ChallansListSkeleton />
    </div>
  );
}
