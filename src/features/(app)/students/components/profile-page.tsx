import { Suspense } from "react";

import { CardBoundary } from "@/components/(app)/card-boundary";
import { can } from "@/config/permissions";

import {
  parseTab,
  PROFILE_TABS,
  type Params,
  type ProfileTab,
} from "../lib/params";

import { StudentsActionsProvider } from "./actions-provider";
import { ProfileHeader } from "./profile/profile-header";
import { TabNav } from "./profile/tab-nav";
import {
  AttendanceTab,
  FeesTab,
  OverviewTab,
  ResultsTab,
} from "./profile/tabs";
import { ProfileHeaderSkeleton, TabSkeleton } from "./skeleton/skeletons";
import { studentsPermissions } from "./students-page";

const TABS = {
  overview: OverviewTab,
  attendance: AttendanceTab,
  fees: FeesTab,
  results: ResultsTab,
};

/** A role sees only the tabs it may read: the accountant no attendance or results, a teacher no fees. */
const allowed = (tab: ProfileTab) =>
  tab === "attendance"
    ? can("attendance.view")
    : tab === "fees"
      ? can("students.view_fees")
      : tab === "results"
        ? can("exams.view")
        : true;

async function Header({ params }: { params: Promise<{ id: string }> }) {
  return <ProfileHeader id={(await params).id} />;
}

async function Body({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Params>;
}) {
  const { id } = await params;
  const wanted = parseTab(await searchParams);
  const tabs = PROFILE_TABS.filter(allowed);
  const tab = tabs.includes(wanted) ? wanted : "overview";
  const Content = TABS[tab];
  return (
    <div className="grid gap-4">
      <TabNav id={id} tab={tab} tabs={tabs} />
      {/* Keyed so each tab shows its own skeleton while its data loads. */}
      <CardBoundary>
        <Suspense key={`${id}-${tab}`} fallback={<TabSkeleton />}>
          <Content id={id} />
        </Suspense>
      </CardBoundary>
    </div>
  );
}

/** A student's profile: the header, then one tab at a time. */
export function ProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Params>;
}) {
  return (
    <StudentsActionsProvider permissions={studentsPermissions()}>
      <div className="grid gap-6">
        <Suspense fallback={<ProfileHeaderSkeleton />}>
          <Header params={params} />
        </Suspense>
        <Body params={params} searchParams={searchParams} />
      </div>
    </StudentsActionsProvider>
  );
}
