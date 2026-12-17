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

export function SummarySkeleton() {
  return (
    <Loading className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {repeat(4, (i) => (
        <Card key={i} size="sm" className="gap-1 px-4">
          <div className="flex items-start justify-between">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="size-8" />
          </div>
          <Skeleton className="h-7 w-20" />
          <Skeleton className="h-3 w-40" />
        </Card>
      ))}
    </Loading>
  );
}

export function ChartSkeleton() {
  return (
    <Loading>
      <Card>
        <CardHeader className="gap-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent>
          <div className="flex h-56 items-end gap-3 ps-10">
            {[40, 55, 35, 60, 45, 70, 50, 65, 80].map((h, i) => (
              <Skeleton
                key={i}
                className="flex-1"
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
        </CardContent>
      </Card>
    </Loading>
  );
}

export function ReasonsSkeleton() {
  return (
    <Loading>
      <Card>
        <CardHeader className="gap-2">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-4 w-52" />
        </CardHeader>
        <CardContent className="grid gap-4">
          {repeat(5, (i) => (
            <div key={i} className="grid gap-1.5">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-2 w-full" />
            </div>
          ))}
        </CardContent>
      </Card>
    </Loading>
  );
}

export function ListSkeleton() {
  return (
    <Loading className="grid gap-3">
      <div className="flex flex-wrap gap-2">
        <Skeleton className="h-9 w-72 max-w-full" />
        {repeat(5, (i) => (
          <Skeleton key={i} className="h-9 w-32" />
        ))}
      </div>
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-24" />
        </CardHeader>
        <CardContent className="grid gap-0">
          {repeat(8, (i) => (
            <div key={i} className="flex items-center gap-4 border-t px-4 py-3">
              <Skeleton className="size-4" />
              <Skeleton className="size-8" />
              <Skeleton className="h-4 w-40" />
              <Skeleton className="hidden h-4 w-20 md:block" />
              <Skeleton className="hidden h-4 w-36 md:block" />
              <Skeleton className="hidden h-4 w-16 md:block" />
              <Skeleton className="ms-auto h-4 w-16" />
            </div>
          ))}
        </CardContent>
      </Card>
    </Loading>
  );
}

export function ProfileHeaderSkeleton() {
  return (
    <Loading className="grid gap-4">
      <Skeleton className="h-4 w-64" />
      <div className="flex items-center gap-4">
        <Skeleton className="size-14" />
        <div className="grid gap-2">
          <Skeleton className="h-7 w-56" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
      </div>
    </Loading>
  );
}

export function TabSkeleton() {
  return (
    <Loading className="grid gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        {repeat(4, (i) => (
          <Skeleton key={i} className="h-16" />
        ))}
      </div>
      <Skeleton className="h-40" />
    </Loading>
  );
}
