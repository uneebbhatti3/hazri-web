"use client";

import { CalendarX2, Plus, Wand2 } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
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
import type { ScheduleView } from "@/lib/mock/exams-shared";

import { useAutoFill } from "../hooks/use-exams";

import { useErrorText, useExamsActions } from "./exams-actions";
import { useDates, useNumbers } from "./shared";

/** Papers by class, with the subjects that still have none. Editing is for a Draft exam and a role that schedules. */
export function ScheduleViewPanel({ schedule }: { schedule: ScheduleView }) {
  const t = useTranslations("Exams.schedule");
  const { open, announce } = useExamsActions();
  const errorText = useErrorText();
  const dates = useDates();
  const { n } = useNumbers();
  const fill = useAutoFill();
  const { exam, editable } = schedule;

  async function autoFill() {
    const result = await fill.mutateAsync(exam.id);
    announce(
      result.ok
        ? t("filled", { count: n(result.value) })
        : errorText(result.code, result.count),
    );
  }

  if (schedule.classes.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <CalendarX2 aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle>{t("emptyTitle")}</EmptyTitle>
          <EmptyDescription>{t("emptyDescription")}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm" role="status">
          {t("complete", {
            done: n(schedule.complete),
            total: n(schedule.classes.length),
          })}
        </p>
        {editable ? (
          <Button
            variant="outline"
            disabled={fill.isPending}
            onClick={() => void autoFill()}
          >
            <Wand2 aria-hidden="true" />
            {t("autoFill")}
          </Button>
        ) : null}
      </div>
      {!editable && exam.status !== "draft" ? (
        <p className="text-muted-foreground text-sm">{t("locked")}</p>
      ) : null}
      <div className="grid gap-4 [&>*]:min-w-0">
        {schedule.classes.map((c) => (
          <Card key={c.grade}>
            <CardHeader>
              <CardTitle>{t("class", { grade: n(c.grade) })}</CardTitle>
              <CardDescription>
                {c.missing.length === 0
                  ? t("allSet")
                  : t("missing", { subjects: c.missing.join(", ") })}
              </CardDescription>
              {editable && c.missing.length > 0 ? (
                <CardAction>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      open({
                        type: "paper",
                        exam,
                        grade: c.grade,
                        subjects: c.missing,
                      })
                    }
                  >
                    <Plus aria-hidden="true" />
                    {t("addPaper")}
                  </Button>
                </CardAction>
              ) : null}
            </CardHeader>
            <CardContent>
              {c.papers.length === 0 ? (
                <p className="text-muted-foreground text-sm">{t("noPapers")}</p>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t("date")}</TableHead>
                        <TableHead>{t("subject")}</TableHead>
                        <TableHead>{t("time")}</TableHead>
                        <TableHead className="text-end">{t("marks")}</TableHead>
                        <TableHead className="text-end">
                          {t("passMarks")}
                        </TableHead>
                        {editable ? (
                          <TableHead className="w-20">
                            <span className="sr-only">{t("actions")}</span>
                          </TableHead>
                        ) : null}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {c.papers.map((p) => (
                        <TableRow key={p.id}>
                          <TableCell>
                            {dates.weekday(p.date)}, {dates.short(p.date)}
                          </TableCell>
                          <TableCell className="font-medium">
                            {p.subject}
                          </TableCell>
                          <TableCell>
                            {dates.clock(p.start)} ·{" "}
                            {t("minutes", { count: n(p.durationMin) })}
                          </TableCell>
                          <TableCell className="text-end tabular-nums">
                            {n(p.totalMarks)}
                          </TableCell>
                          <TableCell className="text-end tabular-nums">
                            {n(p.passMarks)}
                          </TableCell>
                          {editable ? (
                            <TableCell>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() =>
                                  open({
                                    type: "paper",
                                    exam,
                                    grade: c.grade,
                                    subjects: schedule.subjects[c.grade] ?? [],
                                    paper: p,
                                  })
                                }
                              >
                                {t("edit")}
                                <span className="sr-only"> {p.subject}</span>
                              </Button>
                            </TableCell>
                          ) : null}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
