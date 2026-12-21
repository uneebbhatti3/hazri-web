"use client";

import {
  CircleCheck,
  CircleDashed,
  CircleDot,
  Minus,
  Table2,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useId } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Link } from "@/i18n/navigation";
import type { CellState, MarksMatrix } from "@/lib/mock/exams-shared";

import { examHref } from "../lib/params";

import { useDates, useGo, useNumbers } from "./shared";

const STATE = {
  none: { icon: Minus },
  notStarted: { icon: CircleDashed },
  inProgress: { icon: CircleDot },
  complete: { icon: CircleCheck },
} as const;

// Loads the sheet's code before it is asked for, so the first open is quick.
const preload = () => void import("./marks-sheet");

/** Sections against subjects. A cell's state is shown as an icon and as text. */
export function MarksView({
  matrix,
  pendingOnly,
}: {
  matrix: MarksMatrix;
  pendingOnly: boolean;
}) {
  const t = useTranslations("Exams.marks");
  const ts = useTranslations("Exams.cell");
  const dates = useDates();
  const { n } = useNumbers();
  const id = useId();
  const go = useGo((next) => examHref(matrix.exam.id, next));
  const open = (s: CellState) => s === "notStarted" || s === "inProgress";
  const rows = pendingOnly
    ? matrix.rows.filter((r) => r.cells.some((c) => open(c.state)))
    : matrix.rows;

  if (matrix.rows.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Table2 aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle>{t("emptyTitle")}</EmptyTitle>
          <EmptyDescription>{t("emptyDescription")}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm" role="status">
          {t("progress", {
            done: n(matrix.progress.done),
            total: n(matrix.progress.total),
          })}
        </p>
        <div className="flex items-center gap-2">
          <Checkbox
            id={id}
            checked={pendingOnly}
            onCheckedChange={(c) =>
              go({ pending: c === true ? "1" : null, entry: null })
            }
          />
          <label htmlFor={id} className="text-sm">
            {t("pendingOnly")}
          </label>
        </div>
      </div>
      {rows.length === 0 ? (
        <p className="text-muted-foreground text-sm">{t("nonePending")}</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="bg-background sticky start-0 z-10">
                  {t("section")}
                </TableHead>
                {matrix.subjects.map((s) => (
                  <TableHead key={s}>{s}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.sectionId}>
                  <TableCell className="bg-background sticky start-0 z-10 font-medium">
                    {r.label}
                  </TableCell>
                  {matrix.subjects.map((subject) => {
                    const c = r.cells.find((x) => x.subject === subject);
                    if (!c || c.state === "none")
                      return (
                        <TableCell
                          key={subject}
                          className="text-muted-foreground"
                        >
                          <span aria-hidden="true">–</span>
                          <span className="sr-only">{ts("none")}</span>
                        </TableCell>
                      );
                    const Icon = STATE[c.state].icon;
                    const text = ts(c.state);
                    const detail = t("cellDetail", {
                      teacher: c.teacherName,
                      entered: n(c.entered),
                      total: n(c.total),
                      updated: c.updatedAt
                        ? dates.dayTime(c.updatedAt)
                        : ts("never"),
                    });
                    const body = (
                      <span className="inline-flex items-center gap-1 text-sm">
                        <Icon aria-hidden="true" className="size-4 shrink-0" />
                        {text}
                        {c.state === "inProgress" ? (
                          <span className="text-muted-foreground tabular-nums">
                            {n(c.entered)}/{n(c.total)}
                          </span>
                        ) : null}
                      </span>
                    );
                    return (
                      <TableCell key={subject} title={detail}>
                        {c.mine ? (
                          <Link
                            href={examHref(matrix.exam.id, {
                              tab: "marks",
                              pending: pendingOnly ? "1" : null,
                              entry: `${r.sectionId}:${subject}`,
                            })}
                            scroll={false}
                            aria-label={t("openEntry", {
                              subject,
                              section: r.label,
                              state: text,
                            })}
                            className="underline-offset-4 hover:underline"
                            onPointerEnter={preload}
                            onFocus={preload}
                          >
                            {body}
                          </Link>
                        ) : (
                          <span
                            aria-label={t("cellLabel", {
                              subject,
                              section: r.label,
                              state: text,
                              teacher: c.teacherName,
                            })}
                          >
                            {body}
                          </span>
                        )}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      {matrix.teachers.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>{t("teachersTitle")}</CardTitle>
            <CardDescription>{t("teachersDescription")}</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="grid gap-2 text-sm">
              {matrix.teachers.map((tc) => (
                <li
                  key={tc.id}
                  className="flex flex-wrap justify-between gap-2"
                >
                  <span className="font-medium">{tc.name}</span>
                  <span className="text-muted-foreground">
                    {t("teacherPending", { count: n(tc.pending) })}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
