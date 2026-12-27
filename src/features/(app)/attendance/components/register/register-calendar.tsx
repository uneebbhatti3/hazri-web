"use client";

import { useFormatter, useTranslations } from "next-intl";

import { LOW_SECTION, type Register } from "@/lib/mock/attendance-shared";
import { cn } from "@/lib/utils";

import { useAttendanceActions } from "../actions-provider";

import { HATCH } from "./hatch";

/** The register as a month calendar: each school day shows how many students attended. */
export function RegisterCalendar({ register }: { register: Register }) {
  const t = useTranslations("Attendance.register");
  const format = useFormatter();
  const { open, preload } = useAttendanceActions();
  // Monday first; Sunday is the last column and always shaded.
  const weekdays = [1, 2, 3, 4, 5, 6, 0].map((wd) =>
    format.dateTime(new Date(Date.UTC(2026, 11, 6 + wd, 12)), {
      weekday: "short",
      timeZone: "UTC",
    }),
  );
  const offset =
    (new Date(`${register.days[0]!.date}T12:00:00Z`).getUTCDay() + 6) % 7;

  return (
    <div
      className="grid grid-cols-7 gap-1 text-sm"
      role="grid"
      aria-label={t("gridLabel", {
        label: register.label,
        month: register.month,
      })}
    >
      {weekdays.map((w) => (
        <div
          key={w}
          role="columnheader"
          className="text-muted-foreground p-1 text-center text-xs font-medium"
        >
          {w}
        </div>
      ))}
      {Array.from({ length: offset }, (_, i) => (
        <div key={`gap-${i}`} aria-hidden="true" />
      ))}
      {register.days.map((d, i) => {
        const { attended, counted } = register.totals[i]!;
        const marked = !d.reason && counted > 0;
        const rate = counted ? attended / counted : null;
        const body = (
          <>
            <span className="text-xs font-medium">{format.number(d.day)}</span>
            {marked ? (
              <>
                <span className="text-sm font-semibold tabular-nums">
                  {t("calendar.attended", {
                    attended: format.number(attended),
                    counted: format.number(counted),
                  })}
                </span>
                <span
                  className={cn(
                    "text-xs tabular-nums",
                    rate !== null && rate < LOW_SECTION
                      ? "text-danger"
                      : "text-muted-foreground",
                  )}
                >
                  {format.number(rate ?? 0, {
                    style: "percent",
                    maximumFractionDigits: 0,
                  })}
                </span>
              </>
            ) : d.reason ? (
              <span className="text-muted-foreground text-xs">
                {d.reason === "sunday" ? t("sunday") : d.reason}
              </span>
            ) : null}
          </>
        );
        const cell =
          "flex min-h-20 flex-col items-start gap-0.5 rounded-lg border p-2 text-start";
        return marked ? (
          <button
            key={d.date}
            type="button"
            role="gridcell"
            aria-label={t("calendar.open", { date: d.date })}
            onClick={(e) =>
              open(
                { type: "mark", sectionId: register.sectionId, date: d.date },
                e.currentTarget,
              )
            }
            onPointerEnter={() => preload("mark")}
            onFocus={() => preload("mark")}
            className={cn(
              cell,
              "hover:bg-muted focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
            )}
          >
            {body}
          </button>
        ) : (
          <div
            key={d.date}
            role="gridcell"
            className={cn(cell, d.reason && HATCH)}
          >
            {body}
          </div>
        );
      })}
    </div>
  );
}
