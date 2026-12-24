"use client";

import { useTranslations } from "next-intl";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ReportCard } from "@/lib/mock/exams-shared";

import { SchoolLockup } from "@/components/(app)/school-lockup";

import { useDates, useNumbers } from "./shared";

/** One report card. The same layout is shown in the preview and printed on A4. */
export function ReportCardDocument({ card }: { card: ReportCard }) {
  const t = useTranslations("Exams.card");
  const tr = useTranslations("Exams.result");
  const ts = useTranslations("School.titles");
  const dates = useDates();
  const { n, marks, pct } = useNumbers();
  const a = card.attendance;
  const position = (p: number | null, of: number) =>
    p === null ? t("none") : t("positionOf", { position: n(p), total: n(of) });

  return (
    <article
      className="grid gap-4 text-sm"
      aria-label={t("label", { name: card.pupil.name })}
    >
      <header className="grid gap-1 text-center">
        <SchoolLockup school={card.school} />
        <p className="font-medium">
          {card.exam.name} · {t("term", { term: n(card.exam.term) })}
        </p>
        {card.provisional ? (
          <p className="font-semibold uppercase">{t("provisional")}</p>
        ) : null}
      </header>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-1">
        <div>
          <dt className="text-muted-foreground">{t("student")}</dt>
          <dd className="font-medium">{card.pupil.name}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{t("guardian")}</dt>
          <dd className="font-medium">{card.pupil.guardianName}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{t("section")}</dt>
          <dd className="font-medium">{card.pupil.sectionLabel}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{t("roll")}</dt>
          <dd className="font-medium">{card.pupil.roll}</dd>
        </div>
      </dl>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("subject")}</TableHead>
            <TableHead className="text-end">{t("obtained")}</TableHead>
            <TableHead className="text-end">{t("outOf")}</TableHead>
            <TableHead className="text-end">{t("classAverage")}</TableHead>
            <TableHead className="text-end">{t("grade")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {card.rows.map((r) => (
            <TableRow key={r.subject}>
              <TableCell>{r.subject}</TableCell>
              <TableCell className="text-end tabular-nums">
                {r.absent
                  ? t("absent")
                  : r.obtained === null
                    ? t("pending")
                    : marks(r.obtained)}
                {!r.pass && !r.absent && r.obtained !== null ? (
                  <span className="ms-1">{t("failMark")}</span>
                ) : null}
              </TableCell>
              <TableCell className="text-end tabular-nums">
                {n(r.total)}
              </TableCell>
              <TableCell className="text-end tabular-nums">
                {r.classAverage === null ? t("none") : marks(r.classAverage)}
              </TableCell>
              <TableCell className="text-end">{r.grade ?? t("none")}</TableCell>
            </TableRow>
          ))}
          <TableRow className="font-semibold">
            <TableCell>{t("total")}</TableCell>
            <TableCell className="text-end tabular-nums">
              {marks(card.total)}
            </TableCell>
            <TableCell className="text-end tabular-nums">
              {n(card.max)}
            </TableCell>
            <TableCell className="text-end tabular-nums">
              {pct(card.percent)}
            </TableCell>
            <TableCell className="text-end">{card.grade}</TableCell>
          </TableRow>
        </TableBody>
      </Table>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-1">
        <div>
          <dt className="text-muted-foreground">{t("positionSection")}</dt>
          <dd className="font-medium">
            {position(card.positionSection, card.sectionSize)}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{t("result")}</dt>
          <dd className="font-medium">{tr(card.result)}</dd>
        </div>
        <div className="col-span-2">
          <dt className="text-muted-foreground">
            {t("attendance", {
              from: dates.short(card.attendancePeriod.from),
              to: dates.short(card.attendancePeriod.to),
            })}
          </dt>
          <dd className="font-medium">
            {a
              ? t("attendanceSummary", {
                  present: n(a.present),
                  late: n(a.late),
                  absent: n(a.absent),
                  leave: n(a.leave),
                  days: n(a.days),
                })
              : t("none")}
          </dd>
        </div>
        <div className="col-span-2">
          <dt className="text-muted-foreground">{t("remark")}</dt>
          <dd className="font-medium">{card.remark ?? t("none")}</dd>
        </div>
      </dl>
      <footer className="grid grid-cols-3 gap-6 pt-10 text-center">
        {(["classTeacher", "principal", "guardianSign"] as const).map((k) => (
          <div key={k} className="border-t pt-1">
            {k === "classTeacher" && card.classTeacher
              ? `${t(k)}: ${card.classTeacher}`
              : k === "principal"
                ? `${ts(card.school.signatory.title as never)}: ${card.school.signatory.name}`
                : t(k)}
          </div>
        ))}
      </footer>
    </article>
  );
}
