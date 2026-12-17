"use client";

import { Clock, Eye, Pencil, TriangleAlert, Check } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import {
  SECTION_FILTERS,
  SECTION_SORTS,
  type Filters,
  type SectionRow,
} from "@/lib/mock/attendance-shared";
import { cn } from "@/lib/utils";

import { attendanceHref, telHref } from "../../lib/params";
import { useAttendanceActions } from "../actions-provider";

import { Sparkline } from "./sparkline";

const COLUMNS =
  "md:grid-cols-[1.1fr_1.4fr_.7fr_.6fr_.6fr_.6fr_.6fr_1fr_1fr_1.2fr_auto]";

/** The sections for one date. A row opens its roster in the sheet; editing needs the mark permission. */
export function SectionsView({
  rows,
  date,
  filters,
  teacher,
  empty,
}: {
  rows: SectionRow[];
  date: string;
  filters: Filters;
  teacher: boolean;
  empty: React.ReactNode;
}) {
  const t = useTranslations("Attendance.sections");
  const format = useFormatter();
  const params = useSearchParams();
  const { permissions, open, preload, setExport } = useAttendanceActions();
  const href = (patch: Record<string, string | null>) =>
    attendanceHref({ ...Object.fromEntries(params.entries()), ...patch }) +
    "#sections";
  const pct = (n: number) =>
    format.number(n, { style: "percent", maximumFractionDigits: 0 });

  useEffect(() => {
    setExport({
      name: `attendance-${date}`,
      rows: [
        [
          t("columns.section"),
          t("columns.teacher"),
          t("columns.marked"),
          t("columns.present"),
          t("columns.absent"),
          t("columns.late"),
          t("columns.leave"),
          t("columns.rate"),
        ],
        ...rows.map((r) => [
          r.label,
          r.teacherName ?? "",
          String(r.strength),
          String(r.present),
          String(r.absent),
          String(r.late),
          String(r.leave),
          r.rate === null ? "" : String(Math.round(r.rate * 1000) / 10),
        ]),
      ],
    });
    return () => setExport(null);
  }, [rows, date, setExport, t]);

  return (
    <Card id="sections">
      <CardHeader className="gap-3">
        <CardTitle>{teacher ? t("mine") : t("title")}</CardTitle>
        <div className="flex flex-wrap gap-2 print:hidden">
          <div role="group" aria-label={t("filter")} className="flex gap-1">
            {SECTION_FILTERS.map((s) => (
              <Button
                key={s}
                size="sm"
                variant={filters.status === s ? "default" : "outline"}
                aria-pressed={filters.status === s}
                render={<Link href={href({ status: s })} scroll={false} />}
              >
                {t(`filters.${s}`)}
              </Button>
            ))}
          </div>
          <div role="group" aria-label={t("sort")} className="flex gap-1">
            {SECTION_SORTS.map((s) => (
              <Button
                key={s}
                size="sm"
                variant={filters.sort === s ? "secondary" : "ghost"}
                aria-pressed={filters.sort === s}
                render={
                  <Link
                    href={href({
                      sort: s,
                      dir:
                        filters.sort === s && filters.dir === "asc"
                          ? "desc"
                          : "asc",
                    })}
                    scroll={false}
                  />
                }
              >
                {t(`sorts.${s}`)}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent className="grid gap-2">
        {rows.length === 0 ? (
          empty
        ) : (
          <>
            <div
              className={cn(
                "text-muted-foreground hidden gap-3 px-4 text-xs font-medium md:grid",
                COLUMNS,
              )}
              aria-hidden="true"
            >
              <span>{t("columns.section")}</span>
              <span>{t("columns.teacher")}</span>
              <span>{t("columns.marked")}</span>
              <span>{t("columns.present")}</span>
              <span>{t("columns.absent")}</span>
              <span>{t("columns.late")}</span>
              <span>{t("columns.leave")}</span>
              <span>{t("columns.rate")}</span>
              <span>{t("columns.trend")}</span>
              <span>{t("columns.markedBy")}</span>
              <span />
            </div>
            <ul className="overflow-hidden rounded-lg border">
              {rows.map((r) => (
                <li
                  key={r.id}
                  className={cn(
                    "grid gap-2 border-t px-4 py-3 text-sm first:border-t-0 md:items-center md:gap-3",
                    COLUMNS,
                  )}
                >
                  <span className="font-medium">{r.label}</span>
                  <span className="text-muted-foreground flex items-center gap-1 truncate">
                    {r.teacherName ?? "—"}
                    {r.teacherPhone ? (
                      <a
                        href={telHref(r.teacherPhone)}
                        className="underline-offset-4 hover:underline"
                        dir="ltr"
                      >
                        {r.teacherPhone}
                      </a>
                    ) : null}
                  </span>
                  <span className="tabular-nums">{r.strength}</span>
                  <span className="tabular-nums">
                    {r.status === "notMarked" ? "—" : r.present}
                  </span>
                  <span className="tabular-nums">
                    {r.status === "notMarked" ? "—" : r.absent}
                  </span>
                  <span className="tabular-nums">
                    {r.status === "notMarked" ? "—" : r.late}
                  </span>
                  <span className="tabular-nums">
                    {r.status === "notMarked" ? "—" : r.leave}
                  </span>
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="tabular-nums">
                      {r.rate === null ? "—" : pct(r.rate)}
                    </span>
                    <Badge
                      variant="outline"
                      className={cn(
                        "gap-1 rounded-md",
                        r.status === "low" && "text-danger",
                        r.status === "notMarked" && "text-warning",
                        r.status === "ok" && "text-success",
                      )}
                    >
                      {r.status === "low" ? (
                        <TriangleAlert aria-hidden="true" className="size-3" />
                      ) : r.status === "notMarked" ? (
                        <Clock aria-hidden="true" className="size-3" />
                      ) : (
                        <Check aria-hidden="true" className="size-3" />
                      )}
                      {t(`status.${r.status}`)}
                    </Badge>
                  </span>
                  <Sparkline
                    values={r.spark}
                    label={t("spark", { rate: pct(r.spark.at(-1) ?? 0) })}
                  />
                  <span className="text-muted-foreground text-xs">
                    {r.markedBy
                      ? t("by", {
                          name: r.markedBy,
                          time: r.markedAt
                            ? format.dateTime(new Date(`${r.markedAt}:00Z`), {
                                hour: "numeric",
                                minute: "2-digit",
                                timeZone: "UTC",
                              })
                            : "",
                        })
                      : "—"}
                  </span>
                  <Button
                    size="sm"
                    variant={r.status === "notMarked" ? "default" : "outline"}
                    onClick={(e) =>
                      open(
                        { type: "mark", sectionId: r.id, date },
                        e.currentTarget,
                      )
                    }
                    onPointerEnter={() => preload("mark")}
                    onFocus={() => preload("mark")}
                    aria-label={t("open", { label: r.label })}
                  >
                    {permissions.mark ? (
                      <Pencil aria-hidden="true" />
                    ) : (
                      <Eye aria-hidden="true" />
                    )}
                    {permissions.mark
                      ? r.status === "notMarked"
                        ? t("markNow")
                        : t("edit")
                      : t("view")}
                  </Button>
                </li>
              ))}
            </ul>
          </>
        )}
      </CardContent>
    </Card>
  );
}
