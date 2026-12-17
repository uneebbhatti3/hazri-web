"use client";

import { useFormatter, useTranslations } from "next-intl";
import { memo, useCallback, useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AttendanceStatus, Register } from "@/lib/mock/attendance-shared";
import { cn } from "@/lib/utils";

import { useAttendanceActions } from "../actions-provider";

import { HATCH } from "./hatch";
import { RegisterCalendar } from "./register-calendar";

const TONE: Record<AttendanceStatus, string> = {
  present: "text-success",
  absent: "text-danger",
  late: "text-orange",
  leave: "text-gold",
};
const CODE: Record<AttendanceStatus, string> = {
  present: "P",
  absent: "A",
  late: "Lt",
  leave: "L",
};

/** One day for one student. Memoised, so opening a correction re-renders only this cell. */
const Cell = memo(function Cell({
  status,
  label,
  actionable,
  onOpen,
  studentId,
  date,
  name,
}: {
  status: AttendanceStatus | null;
  label: string;
  actionable: boolean;
  onOpen: (
    studentId: string,
    name: string,
    date: string,
    status: AttendanceStatus,
    el: HTMLElement,
  ) => void;
  studentId: string;
  date: string;
  name: string;
}) {
  if (!status) return <span aria-hidden="true">·</span>;
  return (
    <button
      type="button"
      aria-label={label}
      disabled={!actionable}
      onClick={(e) => onOpen(studentId, name, date, status, e.currentTarget)}
      className={cn(
        "focus-visible:ring-ring w-full rounded-sm px-0.5 py-1 text-xs font-medium focus-visible:ring-2 focus-visible:outline-none",
        status === "absent" && "text-danger",
        status === "leave" && "text-gold",
        status === "late" && "text-orange",
        actionable && "hover:bg-muted",
      )}
    >
      {CODE[status]}
    </button>
  );
});

/** The register: students by roll number down the side, the days of the month across. */
export function RegisterGrid({ register }: { register: Register }) {
  const t = useTranslations("Attendance.register");
  const ts = useTranslations("Attendance.sheet.status");
  const format = useFormatter();
  const { open, permissions, setExport, today } = useAttendanceActions();
  const [layout, setLayout] = useState<"grid" | "calendar">("grid");
  const actionable = register.editable && permissions.mark;

  const onOpen = useCallback(
    (
      studentId: string,
      name: string,
      date: string,
      status: AttendanceStatus,
      el: HTMLElement,
    ) =>
      open(
        {
          type: "correct",
          studentId,
          name,
          date,
          status,
          needsReason: date !== today,
        },
        el,
      ),
    [open, today],
  );

  useEffect(() => {
    setExport({
      name: `register-${register.label}-${register.month}`.replaceAll(" ", "-"),
      rows: [
        [
          t("roll"),
          t("student"),
          ...register.days.map((d) => String(d.day)),
          t("presentDays"),
          t("absentDays"),
          t("percent"),
        ],
        ...register.rows.map((r) => [
          r.roll,
          r.name,
          ...r.cells.map((c) => (c ? CODE[c] : "")),
          String(r.present),
          String(r.absent),
          r.percent === null ? "" : String(Math.round(r.percent * 100)),
        ]),
      ],
    });
    return () => setExport(null);
  }, [register, setExport, t]);

  return (
    <div className="grid gap-3">
      <dl className="text-muted-foreground flex flex-wrap gap-x-6 gap-y-1 text-sm">
        <div className="flex gap-1">
          <dt>{t("teacher")}:</dt>
          <dd className="text-foreground font-medium">
            {register.teacherName ?? "—"}
          </dd>
        </div>
        <div className="flex gap-1">
          <dt>{t("room")}:</dt>
          <dd className="text-foreground font-medium">
            {register.room || "—"}
          </dd>
        </div>
        <div className="flex gap-1">
          <dt>{t("average")}:</dt>
          <dd className="text-foreground font-medium tabular-nums">
            {register.average === null
              ? "—"
              : format.number(register.average, {
                  style: "percent",
                  maximumFractionDigits: 1,
                })}
          </dd>
        </div>
      </dl>
      <div
        role="group"
        aria-label={t("layoutLabel")}
        className="flex gap-1 print:hidden"
      >
        {(["grid", "calendar"] as const).map((l) => (
          <Button
            key={l}
            size="sm"
            variant={layout === l ? "default" : "outline"}
            aria-pressed={layout === l}
            onClick={() => setLayout(l)}
          >
            {t(`layout.${l}`)}
          </Button>
        ))}
      </div>
      {layout === "calendar" ? (
        <div className="print:hidden">
          <RegisterCalendar register={register} />
        </div>
      ) : null}
      <div
        className={cn(
          "max-h-[70vh] overflow-auto rounded-lg border print:max-h-none print:overflow-visible",
          layout === "calendar" && "hidden print:block",
        )}
      >
        <table
          className="w-full border-collapse text-sm"
          aria-label={t("gridLabel", {
            label: register.label,
            month: register.month,
          })}
        >
          <thead>
            <tr>
              <th
                scope="col"
                className="bg-background sticky start-0 top-0 z-20 min-w-40 border-b p-2 text-start text-xs"
              >
                {t("student")}
              </th>
              {register.days.map((d) => (
                <th
                  key={d.date}
                  scope="col"
                  title={
                    d.reason
                      ? d.reason === "sunday"
                        ? t("sunday")
                        : d.reason
                      : undefined
                  }
                  className={cn(
                    "bg-background sticky top-0 z-10 min-w-7 border-b p-1 text-center text-xs",
                    d.reason && cn(HATCH, "text-muted-foreground"),
                  )}
                >
                  {format.number(d.day)}
                </th>
              ))}
              {(["presentDays", "absentDays", "percent"] as const).map((k) => (
                <th
                  key={k}
                  scope="col"
                  className="bg-background sticky top-0 z-10 border-b p-1 text-center text-xs"
                >
                  {t(k)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {register.rows.map((r) => (
              <tr key={r.studentId}>
                <th
                  scope="row"
                  className="bg-background sticky start-0 z-10 border-b p-2 text-start text-xs font-medium whitespace-nowrap"
                >
                  <span className="text-muted-foreground tabular-nums">
                    {r.roll}
                  </span>{" "}
                  {r.name}
                </th>
                {register.days.map((d, i) => (
                  <td
                    key={d.date}
                    className={cn(
                      "border-b p-0 text-center",
                      d.reason && HATCH,
                    )}
                  >
                    <Cell
                      status={r.cells[i] ?? null}
                      label={
                        r.cells[i]
                          ? `${r.name}, ${d.date}, ${ts(r.cells[i]!)}`
                          : ""
                      }
                      actionable={actionable}
                      onOpen={onOpen}
                      studentId={r.studentId}
                      date={d.date}
                      name={r.name}
                    />
                  </td>
                ))}
                <td className="border-b p-1 text-center tabular-nums">
                  {r.present}
                </td>
                <td className="border-b p-1 text-center tabular-nums">
                  {r.absent}
                </td>
                <td className="border-b p-1 text-center tabular-nums">
                  {r.percent === null
                    ? "—"
                    : format.number(r.percent, {
                        style: "percent",
                        maximumFractionDigits: 0,
                      })}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th
                scope="row"
                className="bg-background sticky start-0 border-t p-2 text-start text-xs"
              >
                {t("dayTotal")}
              </th>
              {register.totals.map((d, i) => (
                <td
                  key={i}
                  className="border-t p-1 text-center text-xs tabular-nums"
                >
                  {d.counted ? d.attended : ""}
                </td>
              ))}
              <td colSpan={3} />
            </tr>
          </tfoot>
        </table>
      </div>
      <ul
        aria-label={t("legendLabel")}
        className="flex flex-wrap gap-2 print:hidden"
      >
        {(["present", "absent", "late", "leave"] as const).map((k) => (
          <li key={k}>
            <Badge variant="outline" className={TONE[k]}>
              {CODE[k]} · {t(`legend.${k}`)}
            </Badge>
          </li>
        ))}
        <li>
          <Badge
            variant="outline"
            className={cn("text-muted-foreground", HATCH)}
          >
            {t("legend.closed")}
          </Badge>
        </li>
      </ul>
    </div>
  );
}
