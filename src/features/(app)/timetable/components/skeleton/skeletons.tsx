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

export function StripSkeleton() {
  return (
    <Loading className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {repeat(4, (i) => (
        <Card key={i} size="sm" className="gap-1 px-4">
          <div className="flex items-start justify-between">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="size-8" />
          </div>
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-3 w-36" />
        </Card>
      ))}
    </Loading>
  );
}

export function CoverageSkeleton() {
  return (
    <Loading>
      <Card>
        <CardHeader className="gap-2">
          <Skeleton className="h-5 w-44" />
          <Skeleton className="h-4 w-60" />
        </CardHeader>
        <CardContent className="grid gap-3">
          {repeat(5, (i) => (
            <div key={i} className="grid gap-2 sm:grid-cols-[8rem_1fr_auto]">
              <Skeleton className="h-9" />
              <Skeleton className="h-9" />
              <Skeleton className="h-8 w-32" />
            </div>
          ))}
        </CardContent>
      </Card>
    </Loading>
  );
}

export function HealthSkeleton() {
  return (
    <Loading>
      <Card>
        <CardHeader className="gap-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-56" />
        </CardHeader>
        <CardContent className="grid gap-1">
          {repeat(5, (i) => (
            <div key={i} className="flex items-center gap-3 p-2">
              <Skeleton className="size-8" />
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="h-5 w-6" />
            </div>
          ))}
        </CardContent>
      </Card>
    </Loading>
  );
}

export function BoardSkeleton() {
  return (
    <Loading className="grid gap-1">
      <Skeleton className="h-10" />
      {repeat(8, (i) => (
        <div key={i} className="grid grid-cols-[6rem_repeat(6,1fr)] gap-1">
          <Skeleton className="h-12" />
          {repeat(6, (c) => (
            <Skeleton key={c} className="h-12" />
          ))}
        </div>
      ))}
    </Loading>
  );
}

export function BoardCardSkeleton() {
  return (
    <Loading>
      <Card>
        <CardHeader className="gap-3">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-9 w-64" />
        </CardHeader>
        <CardContent>
          <BoardSkeleton />
        </CardContent>
      </Card>
    </Loading>
  );
}

export function WorkloadSkeleton() {
  return (
    <Loading>
      <Card>
        <CardHeader className="gap-2">
          <Skeleton className="h-5 w-44" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent className="grid gap-2">
          {repeat(10, (i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="h-4 w-36" />
              <Skeleton
                className="h-5"
                style={{ width: `${40 + ((i * 17) % 50)}%` }}
              />
            </div>
          ))}
        </CardContent>
      </Card>
    </Loading>
  );
}
