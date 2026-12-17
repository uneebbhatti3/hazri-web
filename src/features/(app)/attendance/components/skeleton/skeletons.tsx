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

export function PanelSkeleton() {
  return (
    <Loading>
      <Card>
        <CardHeader className="gap-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-56" />
        </CardHeader>
        <CardContent className="grid gap-3">
          {repeat(5, (i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="h-9 flex-1" />
              <Skeleton className="h-8 w-24" />
            </div>
          ))}
        </CardContent>
      </Card>
    </Loading>
  );
}

export function TableSkeleton() {
  return (
    <Loading>
      <Card>
        <CardHeader className="gap-3">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-8 w-96 max-w-full" />
        </CardHeader>
        <CardContent className="grid gap-0">
          {repeat(8, (i) => (
            <div key={i} className="flex items-center gap-4 border-t px-4 py-3">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-32" />
              <Skeleton className="hidden h-4 w-40 md:block" />
              <Skeleton className="ms-auto h-8 w-20" />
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
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-64 w-full" />
        </CardContent>
      </Card>
    </Loading>
  );
}

export function RegisterSkeleton() {
  return <TableSkeleton />;
}
