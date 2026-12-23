import { useTranslations } from "next-intl";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

// One skeleton per async part, the size of what replaces it, so nothing shifts when data arrives.
const repeat = (n: number, render: (i: number) => React.ReactNode) =>
  Array.from({ length: n }, (_, i) => render(i));

function Loading({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const t = useTranslations("Dashboard");
  return (
    <div role="status" aria-label={t("loading")} className={className}>
      {children}
    </div>
  );
}

export function SummaryCardSkeleton() {
  return (
    <Loading>
      <Card size="sm" className="gap-1 px-4">
        <div className="flex items-start justify-between">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="size-8" />
        </div>
        <Skeleton className="h-7 w-20" />
        <Skeleton className="h-3 w-40" />
      </Card>
    </Loading>
  );
}

export function AttentionSkeleton() {
  return (
    <Loading>
      <Card size="sm">
        <CardHeader>
          <Skeleton className="h-5 w-40" />
        </CardHeader>
        <CardContent className="grid gap-2">
          <Skeleton className="h-9" />
          <Skeleton className="h-9" />
        </CardContent>
      </Card>
    </Loading>
  );
}

export function RoleCardsSkeleton() {
  return (
    <Loading className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {repeat(6, (i) => (
        <Card key={i} className="gap-3">
          <CardHeader>
            <Skeleton className="h-5 w-32" />
          </CardHeader>
          <CardContent className="grid gap-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-8 w-40" />
          </CardContent>
        </Card>
      ))}
    </Loading>
  );
}

export function TableSkeleton({ rows = 10 }: { rows?: number }) {
  return (
    <Loading>
      <Card>
        <CardContent className="grid gap-2">
          <Skeleton className="h-9 w-full max-w-md" />
          {repeat(rows, (i) => (
            <Skeleton key={i} className="h-11" />
          ))}
        </CardContent>
      </Card>
    </Loading>
  );
}

export function MatrixSkeleton() {
  return (
    <Loading>
      <Card>
        <CardContent className="grid gap-2">
          <Skeleton className="h-9 w-full max-w-lg" />
          {repeat(12, (i) => (
            <Skeleton key={i} className="h-9" />
          ))}
        </CardContent>
      </Card>
    </Loading>
  );
}

export function SheetSkeleton() {
  return (
    <Loading className="grid gap-3 p-4">
      <Skeleton className="h-6 w-48" />
      <Skeleton className="h-4 w-full" />
      {repeat(8, (i) => (
        <Skeleton key={i} className="h-12" />
      ))}
    </Loading>
  );
}

export function PageSkeleton() {
  return (
    <div className="grid gap-4">
      <div className="grid gap-1">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <Skeleton className="h-9 w-80" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {repeat(4, (i) => (
          <SummaryCardSkeleton key={i} />
        ))}
      </div>
      <RoleCardsSkeleton />
    </div>
  );
}
