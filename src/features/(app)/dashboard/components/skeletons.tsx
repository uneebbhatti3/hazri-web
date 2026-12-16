import { useTranslations } from "next-intl";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

// One skeleton per data-fetching card, sized like the card it stands in for.

const repeat = (count: number, render: (i: number) => React.ReactNode) =>
  Array.from({ length: count }, (_, i) => render(i));

function SkeletonCard({
  action = true,
  className,
  children,
}: {
  action?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const t = useTranslations("Dashboard");
  return (
    <Card role="status" aria-label={t("loading")}>
      <CardHeader className="gap-2">
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-40" />
          {action && <Skeleton className="h-4 w-16" />}
        </div>
        <Skeleton className="h-4 w-52" />
      </CardHeader>
      <CardContent className={cn("grid gap-3", className)}>
        {children}
      </CardContent>
    </Card>
  );
}

function Row({ end = "w-16" }: { end?: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="grid gap-1.5">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-3 w-24" />
      </div>
      <Skeleton className={cn("h-4", end)} />
    </div>
  );
}

export function StatCardsSkeleton() {
  const t = useTranslations("Dashboard");
  return (
    <div
      role="status"
      aria-label={t("loading")}
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {repeat(4, (i) => (
        <Card key={i} size="sm" className="flex-row items-center gap-4 px-4">
          <Skeleton className="size-12 rounded-lg" />
          <div className="grid gap-2">
            <Skeleton className="h-7 w-16" />
            <Skeleton className="h-4 w-24" />
          </div>
        </Card>
      ))}
    </div>
  );
}

export function CalendarSkeleton() {
  return (
    <SkeletonCard action={false}>
      <div className="grid grid-cols-7 gap-1">
        {repeat(35, (i) => (
          <Skeleton key={i} className="h-10 rounded-md" />
        ))}
      </div>
    </SkeletonCard>
  );
}

export function NeedsAttentionSkeleton() {
  return (
    <SkeletonCard action={false} className="gap-1 sm:grid-cols-2">
      {repeat(6, (i) => (
        <div key={i} className="flex items-center gap-3 p-2">
          <Skeleton className="size-8 rounded-lg" />
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-5 w-6" />
        </div>
      ))}
    </SkeletonCard>
  );
}

export function FeeCollectionSkeleton() {
  return (
    <SkeletonCard>
      <div className="grid gap-2">
        <Skeleton className="h-7 w-36" />
        <Skeleton className="h-3 w-44" />
      </div>
      <div className="flex h-64 items-end gap-2 ps-12">
        {[78, 80, 79, 81, 77, 76, 75, 70, 52, 0, 0, 0].map((h, i) => (
          <Skeleton
            key={i}
            className="flex-1 rounded-sm"
            style={{ height: `${h}%` }}
          />
        ))}
      </div>
    </SkeletonCard>
  );
}

export function FeeDuesSkeleton() {
  return (
    <SkeletonCard>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-2 2xl:grid-cols-4">
        {repeat(4, (i) => (
          <Skeleton key={i} className="h-16 rounded-lg" />
        ))}
      </div>
      {repeat(6, (i) => (
        <Row key={i} end="w-24" />
      ))}
    </SkeletonCard>
  );
}

export function AttendanceTrendSkeleton() {
  return (
    <SkeletonCard>
      <Skeleton className="h-56 w-full rounded-lg" />
      <Skeleton className="h-3 w-32" />
    </SkeletonCard>
  );
}

export function ClassAttendanceSkeleton() {
  return (
    <SkeletonCard>
      <Skeleton className="h-3 w-56" />
      {repeat(20, (i) => (
        <div
          key={i}
          className="grid grid-cols-[5.5rem_1fr_4rem] items-center gap-3"
        >
          <div className="grid gap-1">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-3 w-14" />
          </div>
          <Skeleton className="h-2 rounded-full" />
          <Skeleton className="h-4" />
        </div>
      ))}
    </SkeletonCard>
  );
}

export function RecentPaymentsSkeleton() {
  return (
    <SkeletonCard>
      <Skeleton className="h-4 w-full" />
      {repeat(6, (i) => (
        <Row key={i} end="w-28" />
      ))}
    </SkeletonCard>
  );
}

export function StaffTodaySkeleton() {
  return (
    <SkeletonCard>
      <div className="grid grid-cols-3 gap-2">
        {repeat(3, (i) => (
          <Skeleton key={i} className="h-16 rounded-lg" />
        ))}
      </div>
      <Skeleton className="h-9 rounded-lg" />
      {repeat(8, (i) => (
        <Row key={i} />
      ))}
    </SkeletonCard>
  );
}

export function ExamsSkeleton() {
  return (
    <SkeletonCard>
      <Skeleton className="h-20 rounded-lg" />
      {repeat(5, (i) => (
        <Row key={i} end="w-20" />
      ))}
    </SkeletonCard>
  );
}

export function RecentNoticesSkeleton() {
  return (
    <SkeletonCard className="gap-5">
      {repeat(5, (i) => (
        <div key={i} className="grid gap-1.5">
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-3 w-28" />
        </div>
      ))}
    </SkeletonCard>
  );
}

export function HeroSkeleton() {
  const t = useTranslations("Dashboard");
  return (
    <div
      role="status"
      aria-label={t("loading")}
      className="grid gap-5 rounded-xl border p-5"
    >
      <div className="grid gap-2">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-72" />
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {repeat(3, (i) => (
          <Skeleton key={i} className="h-32 rounded-lg" />
        ))}
      </div>
      <Skeleton className="h-9 w-96 max-w-full" />
    </div>
  );
}

export function HeaderItemSkeleton({ className }: { className?: string }) {
  return <Skeleton className={cn("h-8 rounded-md", className)} />;
}
