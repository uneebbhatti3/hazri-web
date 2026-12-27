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

export function ListSkeleton() {
  return (
    <Loading>
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-40" />
        </CardHeader>
        <CardContent className="grid gap-3">
          {repeat(8, (i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="size-8 rounded-full" />
              <Skeleton className="h-4 w-48" />
              <Skeleton className="ms-auto h-4 w-24" />
            </div>
          ))}
        </CardContent>
      </Card>
    </Loading>
  );
}

export function ProfileHeaderSkeleton() {
  return (
    <Loading className="flex items-center gap-4">
      <Skeleton className="size-14 rounded-full" />
      <div className="grid gap-2">
        <Skeleton className="h-7 w-56" />
        <Skeleton className="h-4 w-72" />
      </div>
    </Loading>
  );
}

export function TabSkeleton() {
  return (
    <Loading className="grid gap-4 lg:grid-cols-2">
      {repeat(2, (i) => (
        <Card key={i}>
          <CardHeader>
            <Skeleton className="h-5 w-32" />
          </CardHeader>
          <CardContent className="grid gap-3">
            {repeat(5, (j) => (
              <Skeleton key={j} className="h-4 w-full" />
            ))}
          </CardContent>
        </Card>
      ))}
    </Loading>
  );
}

export function StaffLoading() {
  return (
    <div className="grid gap-4">
      <div className="grid gap-2">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-80" />
      </div>
      <SummarySkeleton />
      <ListSkeleton />
    </div>
  );
}
