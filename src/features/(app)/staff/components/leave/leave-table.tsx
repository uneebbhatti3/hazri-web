import { CalendarOff } from "lucide-react";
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
import { listLeave } from "@/lib/mock/staff";
import type { LeaveFilters } from "@/lib/mock/staff-shared";

import { Person } from "../person";
import { RequestLink } from "../request-link";

import { LeaveToolbar } from "./leave-toolbar";

/** The requests for the filters in the URL, waiting ones first. */
export async function LeaveTable({ filters }: { filters: LeaveFilters }) {
  const [data, t, format] = await Promise.all([
    listLeave(filters),
    getTranslations("Staff.leave"),
    getFormatter(),
  ]);
  const date = (iso: string) =>
    format.dateTime(new Date(`${iso}T12:00:00Z`), {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    });
  return (
    <div className="grid gap-3">
      <LeaveToolbar filters={filters} />
      {data.rows.length === 0 ? (
        <CardEmpty
          title={t("title")}
          heading={t("emptyTitle")}
          description={t("emptyDescription")}
          icon={CalendarOff}
        />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>{t("title")}</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">{t("person")}</TableHead>
                  <TableHead scope="col">{t("type")}</TableHead>
                  <TableHead scope="col">{t("dates")}</TableHead>
                  <TableHead scope="col">{t("reason")}</TableHead>
                  <TableHead scope="col">{t("statusColumn")}</TableHead>
                  <TableHead scope="col">{t("cost")}</TableHead>
                  <TableHead scope="col">
                    <span className="sr-only">{t("actions")}</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.rows.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>
                      <Person
                        id={r.staffId}
                        name={r.staffName}
                        detail={r.designation}
                      />
                    </TableCell>
                    <TableCell>{t(`types.${r.type}`)}</TableCell>
                    <TableCell className="tabular-nums">
                      <span className="grid">
                        <span>
                          {r.from === r.to
                            ? date(r.from)
                            : `${date(r.from)} – ${date(r.to)}`}
                        </span>
                        <span className="text-muted-foreground text-xs">
                          {t("days", { count: r.days })}
                        </span>
                      </span>
                    </TableCell>
                    <TableCell className="max-w-56 truncate">
                      {r.reason}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          r.status === "pending"
                            ? "default"
                            : r.status === "approved"
                              ? "secondary"
                              : "outline"
                        }
                      >
                        {t(`statuses.${r.status}`)}
                      </Badge>
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {r.status === "pending" || r.status === "approved" ? (
                        r.uncoveredPeriods > 0 ? (
                          <Badge variant="outline">
                            {t("uncovered", { count: r.uncoveredPeriods })}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground text-xs">
                            {t("noCost")}
                          </span>
                        )
                      ) : null}
                    </TableCell>
                    <TableCell>
                      <RequestLink
                        id={r.id}
                        variant={r.status === "pending" ? "outline" : "link"}
                      >
                        {r.status === "pending"
                          ? t("review")
                          : t("viewRequest")}
                      </RequestLink>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
