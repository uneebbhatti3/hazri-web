"use client";

import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { createPortal } from "react-dom";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { siteConfig } from "@/config/site";
import type { ScheduleView, Tabulation } from "@/lib/mock/exams-shared";

import type { PrintDocs } from "../server/actions";

import { ReportCardDocument } from "./report-card";
import { useDates, useNumbers } from "./shared";

/**
 * Renders a print job into #print-root, opens the browser's print dialog and clears itself afterwards.
 * Printing uses print styles only: the page's own content is hidden by the @media print rules in globals.css.
 * Loaded on first use.
 */
export default function PrintHost({
  docs,
  onDone,
}: {
  docs: PrintDocs;
  onDone: () => void;
}) {
  useEffect(() => {
    const done = () => onDone();
    window.addEventListener("afterprint", done, { once: true });
    // One frame so the documents are in the page before the dialog opens.
    const frame = requestAnimationFrame(() => window.print());
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("afterprint", done);
    };
  }, [docs, onDone]);

  const landscape = docs.kind !== "cards";
  return createPortal(
    <div id="print-root">
      <style>{`@page { size: ${landscape ? "A4 landscape" : "A4"}; margin: 10mm; }`}</style>
      {docs.kind === "cards" ? (
        docs.cards.map((c) => (
          <section key={c.pupil.id} className="break-after-page">
            <ReportCardDocument card={c} />
          </section>
        ))
      ) : docs.kind === "gazette" ? (
        <Gazette sheet={docs.sheet} />
      ) : (
        <DateSheets sheets={docs.sheets} />
      )}
    </div>,
    document.body,
  );
}

function Gazette({ sheet }: { sheet: Tabulation }) {
  const t = useTranslations("Exams.gazette");
  const tr = useTranslations("Exams.result");
  const { n, marks, pct } = useNumbers();
  return (
    <section className="grid gap-3 text-xs">
      <header className="grid gap-1 text-center">
        <p className="text-base font-semibold">{siteConfig.name}</p>
        <p className="font-medium">
          {t("title", { exam: sheet.exam.name, section: sheet.sectionLabel })}
        </p>
        {sheet.provisional ? (
          <p className="font-semibold uppercase">{t("provisional")}</p>
        ) : null}
      </header>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("roll")}</TableHead>
            <TableHead>{t("student")}</TableHead>
            {sheet.papers.map((p) => (
              <TableHead key={p.id} className="text-end">
                {p.subject} ({n(p.totalMarks)})
              </TableHead>
            ))}
            <TableHead className="text-end">{t("total")}</TableHead>
            <TableHead className="text-end">{t("percent")}</TableHead>
            <TableHead>{t("grade")}</TableHead>
            <TableHead className="text-end">{t("position")}</TableHead>
            <TableHead>{t("result")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sheet.rows.map((r) => (
            <TableRow key={r.pupilId}>
              <TableCell>{r.roll}</TableCell>
              <TableCell>{r.name}</TableCell>
              {r.cells.map((c) => (
                <TableCell key={c.paperId} className="text-end tabular-nums">
                  {!c.entered
                    ? "–"
                    : c.absent
                      ? t("absent")
                      : marks(c.marks ?? 0)}
                </TableCell>
              ))}
              <TableCell className="text-end tabular-nums">
                {marks(r.total)}
              </TableCell>
              <TableCell className="text-end tabular-nums">
                {pct(r.percent)}
              </TableCell>
              <TableCell>{r.grade}</TableCell>
              <TableCell className="text-end tabular-nums">
                {r.positionSection === null ? "–" : n(r.positionSection)}
              </TableCell>
              <TableCell>{tr(r.result)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </section>
  );
}

function DateSheets({ sheets }: { sheets: ScheduleView[] }) {
  const t = useTranslations("Exams.dateSheet");
  const dates = useDates();
  const { n } = useNumbers();
  return (
    <>
      {sheets.map((s) => (
        <section
          key={s.exam.id}
          className="grid break-after-page gap-3 text-xs"
        >
          <header className="grid gap-1 text-center">
            <p className="text-base font-semibold">{siteConfig.name}</p>
            <p className="font-medium">
              {t("title", { exam: s.exam.name })} ·{" "}
              {dates.day(s.exam.startDate)} – {dates.day(s.exam.endDate)}
            </p>
          </header>
          {s.classes.map((c) => (
            <div key={c.grade} className="grid gap-1">
              <h3 className="font-semibold">
                {t("class", { grade: n(c.grade) })}
              </h3>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("date")}</TableHead>
                    <TableHead>{t("day")}</TableHead>
                    <TableHead>{t("subject")}</TableHead>
                    <TableHead>{t("time")}</TableHead>
                    <TableHead className="text-end">{t("marks")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {c.papers.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell>{dates.day(p.date)}</TableCell>
                      <TableCell>{dates.weekday(p.date)}</TableCell>
                      <TableCell>{p.subject}</TableCell>
                      <TableCell>{dates.clock(p.start)}</TableCell>
                      <TableCell className="text-end tabular-nums">
                        {n(p.totalMarks)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ))}
        </section>
      ))}
    </>
  );
}
