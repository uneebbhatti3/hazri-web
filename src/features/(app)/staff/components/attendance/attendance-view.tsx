import { Part } from "../part";
import { ListSkeleton, SummarySkeleton } from "../skeleton/skeletons";
import type { Filters } from "@/lib/mock/staff-shared";

import { Controls } from "./controls";
import { Absentees } from "./absentees";
import { DaySummary } from "./day-summary";
import { DayTable } from "./day-table";
import { RegisterGrid } from "./register-grid";

/** Staff attendance: one day at a time, or a month register. */
export function AttendanceView({
  sub,
  date,
  today,
  month,
  status,
}: {
  sub: "day" | "register";
  date: string;
  today: string;
  month: string;
  status: Filters["today"];
}) {
  return (
    <>
      <Controls
        sub={sub}
        date={date}
        today={today}
        month={month}
        status={status}
      />
      {sub === "day" ? (
        <>
          <Part fallback={<SummarySkeleton />}>
            <DaySummary date={date} />
          </Part>
          <div className="grid items-start gap-4 xl:grid-cols-[2fr_1fr]">
            <Part fallback={<ListSkeleton />}>
              <DayTable date={date} status={status} />
            </Part>
            <Part fallback={<ListSkeleton />}>
              <Absentees />
            </Part>
          </div>
        </>
      ) : (
        <Part fallback={<ListSkeleton />}>
          <RegisterGrid month={month} status={status} />
        </Part>
      )}
    </>
  );
}
