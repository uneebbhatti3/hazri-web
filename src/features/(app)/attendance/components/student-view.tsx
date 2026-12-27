import { CalendarX } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AttendanceCalendar } from "@/features/(app)/students";
import { Link } from "@/i18n/navigation";
import { getChildren } from "@/lib/mock/attendance";
import { getStudentAttendance } from "@/lib/mock/students";
import { TODAY_ISO } from "@/lib/mock/students-shared";

import { attendanceHref, scope } from "../lib/params";

import { BlankState } from "./blank-state";

/** A student's or parent's read-only calendar. A parent picks a child from the guardian links. */
export async function StudentView({ child }: { child: string | null }) {
  const [t, format] = await Promise.all([
    getTranslations("Attendance.student"),
    getFormatter(),
  ]);
  const children =
    scope.role === "parent" ? await getChildren(scope.guardianId) : [];
  const id =
    scope.role === "parent"
      ? (children.find((c) => c.id === child)?.id ?? children[0]?.id ?? null)
      : scope.studentId;
  const data = id ? await getStudentAttendance(id) : null;
  return (
    <Card>
      <CardHeader className="gap-2">
        <CardTitle>{t("title")}</CardTitle>
        {children.length > 1 ? (
          <div
            role="group"
            aria-label={t("children")}
            className="flex flex-wrap gap-1"
          >
            {children.map((c) => (
              <Button
                key={c.id}
                size="sm"
                variant={c.id === id ? "default" : "outline"}
                aria-pressed={c.id === id}
                render={
                  <Link href={attendanceHref({ child: c.id })} scroll={false} />
                }
              >
                {c.name}
              </Button>
            ))}
          </div>
        ) : null}
      </CardHeader>
      <CardContent className="grid gap-4">
        {!data ? (
          <BlankState
            icon={CalendarX}
            heading={t("emptyTitle")}
            description={t("emptyDescription")}
          />
        ) : (
          <>
            <dl className="grid gap-3 sm:grid-cols-3">
              {[
                [
                  t("percent"),
                  data.percent === null
                    ? "—"
                    : format.number(data.percent, {
                        style: "percent",
                        maximumFractionDigits: 1,
                      }),
                ],
                [t("streak"), t("days", { count: data.streak })],
                [t("absences"), t("days", { count: data.absencesYear })],
              ].map(([label, value]) => (
                <div key={label} className="bg-muted/50 rounded-lg p-3">
                  <dt className="text-muted-foreground text-xs">{label}</dt>
                  <dd className="font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            <AttendanceCalendar today={TODAY_ISO} days={data.month} />
          </>
        )}
      </CardContent>
    </Card>
  );
}
