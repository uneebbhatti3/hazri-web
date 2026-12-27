import { Suspense } from "react";

import { AttendanceTrend } from "./cards/attendance-trend";
import { Calendar } from "./cards/calendar";
import { ClassAttendance } from "./cards/class-attendance";
import { Exams } from "./cards/exams";
import { FeeCollection } from "./cards/fee-collection";
import { FeeDues } from "./cards/fee-dues";
import { Hero } from "./cards/hero";
import { NeedsAttention } from "./cards/needs-attention";
import { RecentNotices } from "./cards/recent-notices";
import { RecentPayments } from "./cards/recent-payments";
import { StaffToday } from "./cards/staff-today";
import { StatCards } from "./cards/stat-cards";
import { CardBoundary } from "@/components/(app)/card-boundary";
import { GetStarted } from "@/features/(app)/onboarding";
import { Masonry, Tile } from "./row";
import {
  AttendanceTrendSkeleton,
  CalendarSkeleton,
  ClassAttendanceSkeleton,
  ExamsSkeleton,
  FeeCollectionSkeleton,
  FeeDuesSkeleton,
  HeroSkeleton,
  NeedsAttentionSkeleton,
  RecentNoticesSkeleton,
  RecentPaymentsSkeleton,
  StaffTodaySkeleton,
  StatCardsSkeleton,
} from "./skeletons";

/** The owner's dashboard. Every card loads on its own behind a skeleton of its size. */
export function OwnerDashboard() {
  return (
    <div className="grid gap-4">
      <CardBoundary>
        <Suspense fallback={null}>
          <GetStarted />
        </Suspense>
      </CardBoundary>
      <CardBoundary>
        <Suspense fallback={<HeroSkeleton />}>
          <Hero />
        </Suspense>
      </CardBoundary>
      <CardBoundary>
        <Suspense fallback={<StatCardsSkeleton />}>
          <StatCards />
        </Suspense>
      </CardBoundary>
      <Masonry>
        <Tile fallback={<FeeCollectionSkeleton />}>
          <FeeCollection />
        </Tile>
        <Tile fallback={<FeeDuesSkeleton />}>
          <FeeDues />
        </Tile>
        <Tile fallback={<AttendanceTrendSkeleton />}>
          <AttendanceTrend />
        </Tile>
        <Tile fallback={<ClassAttendanceSkeleton />}>
          <ClassAttendance />
        </Tile>
        <Tile fallback={<RecentNoticesSkeleton />}>
          <RecentNotices />
        </Tile>
        <Tile fallback={<ExamsSkeleton />}>
          <Exams />
        </Tile>
        <Tile fallback={<CalendarSkeleton />}>
          <Calendar />
        </Tile>
        <Tile fallback={<NeedsAttentionSkeleton />}>
          <NeedsAttention />
        </Tile>
        <Tile fallback={<RecentPaymentsSkeleton />}>
          <RecentPayments />
        </Tile>
        <Tile fallback={<StaffTodaySkeleton />}>
          <StaffToday />
        </Tile>
      </Masonry>
    </div>
  );
}
