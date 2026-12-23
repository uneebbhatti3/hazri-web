import { UserX } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { CardEmpty } from "@/components/(app)/card-empty";
import { can } from "@/config/permissions";
import { pendingLeaveCount } from "@/lib/mock/staff-status";

import { parseParams, type Params } from "../lib/params";

import { StaffActionsProvider } from "./actions-provider";
import { AttendanceView } from "./attendance/attendance-view";
import { DirectoryView } from "./directory/directory-view";
import { HeaderActions } from "./header-actions";
import { LeaveView } from "./leave/leave-view";
import { ListSkeleton, SummarySkeleton } from "./skeleton/skeletons";
import { ViewNav } from "./view-nav";

/** What the client parts may do. */
export const staffPermissions = () => ({
  manage: can("staff.manage"),
  mark: can("staff.mark"),
  leave: can("staff.leave"),
  viewSalary: can("staff.view_salary"),
});

async function Content({ searchParams }: { searchParams: Promise<Params> }) {
  const p = parseParams(await searchParams);
  const t = await getTranslations("Staff");
  return (
    <>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid gap-1">
          <h1 className="text-2xl font-semibold">{t("title")}</h1>
          <p className="text-muted-foreground text-sm">{t("description")}</p>
        </div>
        <HeaderActions view={p.view} date={p.date} />
      </header>
      <ViewNav view={p.view} pending={pendingLeaveCount()} />
      {p.view === "directory" ? (
        <DirectoryView filters={p.filters} />
      ) : p.view === "attendance" ? (
        <AttendanceView
          sub={p.sub}
          date={p.date}
          today={p.today}
          month={p.month}
          status={p.attendanceStatus}
        />
      ) : (
        <LeaveView filters={p.leave} />
      )}
    </>
  );
}

async function NoAccess() {
  const t = await getTranslations("Staff");
  return (
    <CardEmpty
      title={t("title")}
      heading={t("noAccessTitle")}
      description={t("noAccessDescription")}
      icon={UserX}
    />
  );
}

/** The staff page. The shell renders at once; every part streams in on its own. */
export function StaffPage({ searchParams }: { searchParams: Promise<Params> }) {
  if (!can("staff.view")) return <NoAccess />;
  return (
    <StaffActionsProvider
      permissions={staffPermissions()}
      today={parseParams({}).today}
    >
      <div className="grid gap-4">
        <Suspense
          fallback={
            <>
              <SummarySkeleton />
              <ListSkeleton />
            </>
          }
        >
          <Content searchParams={searchParams} />
        </Suspense>
      </div>
    </StaffActionsProvider>
  );
}
