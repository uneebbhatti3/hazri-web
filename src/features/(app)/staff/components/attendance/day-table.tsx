import { CalendarOff, SearchX } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import { CardEmpty } from "@/components/(app)/card-empty";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getDay, getStaffNames } from "@/lib/mock/staff";
import type { Filters } from "@/lib/mock/staff-shared";

import { Person } from "../person";
import { StatusBadge } from "../status-badge";

import { RequestLink } from "../request-link";

/** Who is in on the day, with what each absence leaves uncovered. */
export async function DayTable({
  date,
  status,
}: {
  date: string;
  status: Filters["today"];
}) {
  const [d, t, format, names] = await Promise.all([
    getDay(date, status),
    getTranslations("Staff.attendance"),
    getFormatter(),
    getStaffNames(),
  ]);
  if (!d.schoolDay) {
    return (
      <CardEmpty
        title={t("dayTitle")}
        heading={t("closedTitle")}
        description={t("closedDescription", {
          reason: d.closedFor === "sunday" ? t("sunday") : (d.closedFor ?? ""),
        })}
        icon={CalendarOff}
      />
    );
  }
  if (d.rows.length === 0) {
    return (
      <CardEmpty
        title={t("dayTitle")}
        heading={t("noResultsTitle")}
        description={t("noResultsDescription")}
        icon={SearchX}
      />
    );
  }
  const time = (iso: string) =>
    format.dateTime(new Date(iso), {
      hour: "numeric",
      minute: "2-digit",
      timeZone: "Asia/Karachi",
    });
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("dayTitle")}</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">{t("person")}</TableHead>
              <TableHead scope="col">{t("statusColumn")}</TableHead>
              <TableHead scope="col">{t("classes")}</TableHead>
              <TableHead scope="col">{t("markedBy")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {d.rows.map((r) => (
              <TableRow key={r.id}>
                <TableCell>
                  <Person id={r.id} name={r.name} detail={r.designation} />
                </TableCell>
                <TableCell>
                  <span className="grid gap-1">
                    <StatusBadge status={r.status} />
                    {r.note ? (
                      <span className="text-muted-foreground text-xs">
                        {r.note}
                      </span>
                    ) : null}
                  </span>
                </TableCell>
                <TableCell>
                  {r.periods > 0 ? (
                    r.coveredBy && r.uncovered === 0 ? (
                      <span className="text-sm">
                        {t("coveredBy", { name: r.coveredBy })}
                      </span>
                    ) : r.uncovered > 0 ? (
                      <Badge variant="destructive">
                        {t("uncovered", {
                          uncovered: r.uncovered,
                          periods: r.periods,
                        })}
                      </Badge>
                    ) : (
                      <span className="text-sm">
                        {t("periodsCovered", { periods: r.periods })}
                      </span>
                    )
                  ) : null}
                </TableCell>
                <TableCell className="text-sm">
                  {r.leaveId ? (
                    <RequestLink id={r.leaveId} />
                  ) : r.markedBy ? (
                    <span className="grid">
                      <span>
                        {r.markedBy === "owner"
                          ? t("owner")
                          : (names.get(r.markedBy) ?? r.markedBy)}
                        {r.edited ? (
                          <Badge variant="outline">{t("edited")}</Badge>
                        ) : null}
                      </span>
                      {r.markedAt ? (
                        <span className="text-muted-foreground text-xs">
                          {time(r.markedAt)}
                        </span>
                      ) : null}
                    </span>
                  ) : null}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
