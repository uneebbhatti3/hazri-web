"use client";

import { FileText, Info, Printer } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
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
import type { Tabulation } from "@/lib/mock/exams-shared";

import { examHref } from "../lib/params";

import { useExamsActions } from "./exams-actions";
import { Picker, useGo, useNumbers } from "./shared";

// Loads the preview's code before it is asked for.
const preload = () => void import("./card-sheet");

/** The tabulation sheet of one section. Rows are keyboard-reachable; every figure also has its text. */
export function ResultsView({
  examId,
  sections,
  sectionId,
  sheet,
}: {
  examId: string;
  sections: { id: string; label: string; classTeacherName: string }[];
  sectionId: string;
  sheet: Tabulation | null;
}) {
  const t = useTranslations("Exams.results");
  const tr = useTranslations("Exams.result");
  const { open, print, printing } = useExamsActions();
  const { n, marks, pct } = useNumbers();
  const go = useGo((next) => examHref(examId, next));

  if (sections.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <FileText aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle>{t("noSectionsTitle")}</EmptyTitle>
          <EmptyDescription>{t("noSectionsDescription")}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Picker
          label={t("section")}
          items={sections.map((s) => ({
            value: s.id,
            label: s.classTeacherName
              ? `${s.label} · ${s.classTeacherName}`
              : s.label,
          }))}
          value={sectionId}
          onChange={(v) => go({ section: v, card: null })}
        />
        {sheet ? (
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              disabled={printing}
              onClick={() =>
                print({ kind: "gazette", examId, sectionId: sheet.sectionId })
              }
            >
              <Printer aria-hidden="true" />
              {t("printGazette")}
            </Button>
            {sheet.canPrint ? (
              <Button
                variant="outline"
                disabled={printing}
                onClick={() =>
                  print(
                    { kind: "cards", examId, sectionId: sheet.sectionId },
                    sheet.rows.length,
                  )
                }
              >
                <Printer aria-hidden="true" />
                {t("printCards", { count: n(sheet.rows.length) })}
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
      {sheet ? (
        <>
          <p
            role="status"
            className="flex items-start gap-2 rounded-lg border p-3 text-sm"
          >
            <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            {sheet.exam.status === "published" && sheet.missing === 0
              ? t("published")
              : t("provisional", { count: n(sheet.missing) })}
          </p>
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="bg-background sticky start-0 z-10">
                    {t("student")}
                  </TableHead>
                  {sheet.papers.map((p) => (
                    <TableHead key={p.id} className="text-end">
                      {p.subject}
                      <span className="text-muted-foreground block text-xs font-normal">
                        {t("outOf", { total: n(p.totalMarks) })}
                      </span>
                    </TableHead>
                  ))}
                  <TableHead className="text-end">{t("total")}</TableHead>
                  <TableHead className="text-end">{t("percent")}</TableHead>
                  <TableHead>{t("grade")}</TableHead>
                  <TableHead className="text-end">{t("position")}</TableHead>
                  <TableHead>{t("result")}</TableHead>
                  <TableHead>
                    <span className="sr-only">{t("actions")}</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sheet.rows.map((r) => (
                  <TableRow key={r.pupilId}>
                    <TableCell className="bg-background sticky start-0 z-10 font-medium">
                      <span className="text-muted-foreground me-2 tabular-nums">
                        {r.roll}
                      </span>
                      {r.name}
                    </TableCell>
                    {r.cells.map((c) => (
                      <TableCell
                        key={c.paperId}
                        className="text-end tabular-nums"
                      >
                        {!c.entered
                          ? t("pending")
                          : c.absent
                            ? t("absent")
                            : marks(c.marks ?? 0)}
                        {c.entered && !c.absent && !c.pass ? (
                          <span className="ms-1">{t("failMark")}</span>
                        ) : null}
                      </TableCell>
                    ))}
                    <TableCell className="text-end tabular-nums">
                      {marks(r.total)}/{n(r.max)}
                    </TableCell>
                    <TableCell className="text-end tabular-nums">
                      {pct(r.percent)}
                    </TableCell>
                    <TableCell>{r.grade}</TableCell>
                    <TableCell className="text-end tabular-nums">
                      {r.positionSection === null ? "–" : n(r.positionSection)}
                    </TableCell>
                    <TableCell>{tr(r.result)}</TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          nativeButton={false}
                          render={
                            <Link
                              href={examHref(examId, {
                                tab: "results",
                                section: sheet.sectionId,
                                card: r.pupilId,
                              })}
                              scroll={false}
                              onPointerEnter={preload}
                              onFocus={preload}
                            />
                          }
                        >
                          {t("card")}
                          <span className="sr-only"> {r.name}</span>
                        </Button>
                        {sheet.canEditRemarks ? (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                              open({
                                type: "remark",
                                examId,
                                pupilId: r.pupilId,
                                name: r.name,
                                text: sheet.remarks[r.pupilId] ?? "",
                              })
                            }
                          >
                            {sheet.remarks[r.pupilId]
                              ? t("editRemark")
                              : t("addRemark")}
                            <span className="sr-only"> {r.name}</span>
                          </Button>
                        ) : null}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      ) : null}
    </div>
  );
}
