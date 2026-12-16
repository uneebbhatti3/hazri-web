import { useTranslations } from "next-intl";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

// One skeleton per async component, the size of what replaces it, so nothing shifts when data arrives.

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
    <Loading className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
      {repeat(6, (i) => (
        <Card key={i} size="sm" className="flex-row items-center gap-3 px-4">
          <Skeleton className="size-10 rounded-lg" />
          <div className="grid gap-1.5">
            <Skeleton className="h-6 w-14" />
            <Skeleton className="h-3 w-24" />
          </div>
        </Card>
      ))}
    </Loading>
  );
}

export function AttentionSkeleton() {
  return (
    <Loading>
      <Card>
        <CardHeader className="gap-2">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-4 w-52" />
        </CardHeader>
        <CardContent className="grid gap-1">
          {repeat(3, (i) => (
            <div key={i} className="flex items-center gap-3 p-2">
              <Skeleton className="size-8 rounded-lg" />
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="h-5 w-6" />
            </div>
          ))}
        </CardContent>
      </Card>
    </Loading>
  );
}

export function ChartSkeleton() {
  return (
    <Loading>
      <Card>
        <CardHeader className="gap-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-56" />
        </CardHeader>
        <CardContent>
          <div className="flex h-64 items-end gap-3 ps-10">
            {[90, 95, 92, 94, 88, 91, 93, 89, 90, 87].map((h, i) => (
              <Skeleton
                key={i}
                className="flex-1 rounded-sm"
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
        </CardContent>
      </Card>
    </Loading>
  );
}

export function ListSkeleton() {
  return (
    <Loading>
      <Card>
        <CardHeader className="gap-3">
          <Skeleton className="h-5 w-24" />
          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-9 w-64 max-w-full" />
            <Skeleton className="h-9 w-32" />
            <Skeleton className="h-9 w-40" />
            <Skeleton className="h-9 w-36" />
          </div>
        </CardHeader>
        <CardContent className="grid gap-3">
          {repeat(3, (g) => (
            <div key={g} className="overflow-hidden rounded-lg border">
              <Skeleton className="h-11 rounded-none" />
              {repeat(2, (r) => (
                <div
                  key={r}
                  className="flex items-center gap-4 border-t px-4 py-3"
                >
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="hidden h-4 w-16 md:block" />
                  <Skeleton className="h-8 flex-1" />
                  <Skeleton className="hidden h-4 w-12 md:block" />
                  <Skeleton className="hidden h-4 w-12 md:block" />
                </div>
              ))}
            </div>
          ))}
        </CardContent>
      </Card>
    </Loading>
  );
}

export function SheetTitleSkeleton() {
  return <Skeleton className="h-6 w-32" />;
}

export function SheetBodySkeleton() {
  return (
    <Loading className="grid gap-3">
      <div className="grid grid-cols-2 gap-3">
        {repeat(4, (i) => (
          <Skeleton key={i} className="h-16 rounded-lg" />
        ))}
      </div>
      <Skeleton className="h-32 rounded-lg" />
    </Loading>
  );
}
