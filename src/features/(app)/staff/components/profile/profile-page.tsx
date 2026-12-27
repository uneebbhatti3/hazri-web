import { Suspense } from "react";

import { can } from "@/config/permissions";
import { getMember } from "@/lib/mock/staff";
import { PROFILE_TABS, type ProfileTab } from "@/lib/mock/staff-shared";

import { mockToday, parseTab, scope, type Params } from "../../lib/params";
import { StaffActionsProvider } from "../actions-provider";
import { Part } from "../part";
import { staffPermissions } from "../staff-page";
import { ProfileHeaderSkeleton, TabSkeleton } from "../skeleton/skeletons";

import { ProfileHeader } from "./profile-header";
import { TabNav } from "./tab-nav";
import {
  AttendanceTab,
  EmploymentTab,
  LeaveTab,
  OverviewTab,
  TeachingTab,
} from "./tabs";

const TABS = {
  overview: OverviewTab,
  employment: EmploymentTab,
  teaching: TeachingTab,
  attendance: AttendanceTab,
  leave: LeaveTab,
};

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
  const sp = await searchParams;
  const member = await getMember(id, scope);
  // Only teachers have a teaching tab.
  const tabs = PROFILE_TABS.filter(
    (t) => t !== "teaching" || member?.category === "teacher",
  );
  const wanted = parseTab(sp);
  const tab: ProfileTab = tabs.includes(wanted) ? wanted : "overview";
  const Content = TABS[tab];
  return (
    <div className="grid gap-4">
      <TabNav id={id} tab={tab} tabs={tabs} />
      {/* Keyed so each tab shows its own skeleton while its data loads. */}
      <Part fallback={<TabSkeleton />}>
        <Suspense key={`${id}-${tab}`} fallback={<TabSkeleton />}>
          <Content id={id} params={sp} />
        </Suspense>
      </Part>
    </div>
  );
}

/** A staff member's profile: the header, then one tab at a time. */
export function ProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Params>;
}) {
  if (!can("staff.view")) return null;
  return (
    <StaffActionsProvider permissions={staffPermissions()} today={mockToday()}>
      <div className="grid gap-6">
        <Suspense fallback={<ProfileHeaderSkeleton />}>
          <Header params={params} />
        </Suspense>
        <Body params={params} searchParams={searchParams} />
      </div>
    </StaffActionsProvider>
  );
}
