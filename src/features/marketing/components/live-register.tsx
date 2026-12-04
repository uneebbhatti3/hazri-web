"use client";

import { Users } from "lucide-react";
import * as m from "motion/react-m";
import { useTranslations } from "next-intl";
import { useId, useState, type CSSProperties } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import {
  ALL_PRESENT,
  ATTENDANCE_STATUSES,
  INITIAL_MARKS,
  SAMPLE_STUDENTS,
  type AttendanceStatus,
  type Marks,
} from "../fixtures/register";

import { STATUS_TONE, StatusMark } from "./status-mark";

function count(marks: Marks, status: AttendanceStatus) {
  return Object.values(marks).filter((value) => value === status).length;
}

export function LiveRegister({
  showHints = false,
  rows = SAMPLE_STUDENTS.length,
  className,
}: {
  showHints?: boolean;
  /** How many students to show; the summary still counts the whole class. */
  rows?: number;
  className?: string;
}) {
  const t = useTranslations("Register");
  const id = useId();
  const [marks, setMarks] = useState<Marks>(INITIAL_MARKS);
  // The entrance plays once; any interaction switches it off.
  const [touched, setTouched] = useState(false);

  const update = (next: Marks) => {
    setTouched(true);
    setMarks(next);
  };

  const summary = t("summary", {
    present: count(marks, "present"),
    absent: count(marks, "absent"),
    late: count(marks, "late"),
    leave: count(marks, "leave"),
  });

  return (
    <div className={cn("w-full min-w-0 text-start", className)}>
      <div className="bg-background overflow-hidden rounded-xl border">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
          <p className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="bg-primary-soft text-primary flex size-10 items-center justify-center rounded-lg"
            >
              <Users className="size-5" />
            </span>
            <span className="text-base font-semibold">{t("heading")}</span>
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              className="h-auto min-h-11 px-4 whitespace-normal"
              onClick={() => update(ALL_PRESENT)}
            >
              {t("markAll")}
            </Button>
            <Button
              variant="ghost"
              className="h-auto min-h-11 px-4"
              onClick={() => update(INITIAL_MARKS)}
            >
              {t("reset")}
            </Button>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="bg-muted text-muted-foreground flex gap-3 border-b px-4 py-2 text-xs font-medium"
        >
          <span className="w-8">{t("roll")}</span>
          <span>{t("name")}</span>
          <span className="ms-auto">{t("status")}</span>
        </div>

        <ul>
          {SAMPLE_STUDENTS.slice(0, rows).map((student, row) => {
            const nameId = `${id}-${student.id}`;
            return (
              <li
                key={student.id}
                className="@container border-b px-4 py-2.5 last:border-b-0"
              >
                <div
                  role="radiogroup"
                  aria-labelledby={nameId}
                  className="flex flex-col gap-1.5 @lg:flex-row @lg:items-center @lg:gap-3"
                >
                  <p
                    id={nameId}
                    className="flex min-w-0 flex-1 gap-3 font-medium"
                  >
                    <span className="text-muted-foreground w-8 shrink-0 tabular-nums">
                      {student.roll}
                    </span>
                    <bdi>{t(`names.${student.id}`)}</bdi>
                  </p>
                  <div className="bg-muted grid grid-cols-4 gap-1 rounded-full p-1">
                    {ATTENDANCE_STATUSES.map((status) => {
                      const checked = marks[student.id] === status;
                      return (
                        <label key={status} className="relative block">
                          <input
                            type="radio"
                            className="peer absolute inset-0 cursor-pointer opacity-0"
                            name={nameId}
                            value={status}
                            checked={checked}
                            onChange={() =>
                              update({ ...marks, [student.id]: status })
                            }
                          />
                          <span
                            style={{ "--row": row } as CSSProperties}
                            className={cn(
                              "peer-focus-visible:outline-ring pointer-events-none flex min-h-11 min-w-14 items-center justify-center gap-1 rounded-full px-2.5 text-center text-xs leading-tight transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 [&:lang(ur)]:text-sm [&:lang(ur)]:leading-normal",
                              checked
                                ? cn(
                                    "bg-background shadow-card font-semibold",
                                    STATUS_TONE[status],
                                    !touched && "register-in",
                                  )
                                : "text-muted-foreground peer-hover:text-foreground",
                            )}
                          >
                            <m.span
                              key={checked ? "chosen" : "other"}
                              initial={
                                touched && checked ? { scale: 0.2 } : false
                              }
                              animate={{ scale: 1 }}
                              transition={{
                                type: "spring",
                                stiffness: 500,
                                damping: 15,
                              }}
                              className="flex"
                            >
                              <StatusMark
                                status={status}
                                className={
                                  checked ? undefined : "text-muted-foreground"
                                }
                              />
                            </m.span>
                            <span className="@max-sm:sr-only">
                              {t(`statuses.${status}`)}
                            </span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <p className="bg-primary-soft text-primary border-t px-4 py-3 text-sm font-semibold">
          <m.span
            key={summary}
            className="block"
            initial={touched ? { opacity: 0, y: 8 } : false}
            animate={{ opacity: 1, y: 0 }}
          >
            {summary}
          </m.span>
        </p>
      </div>
      <p aria-live="polite" className="sr-only">
        {touched ? summary : ""}
      </p>
      {showHints ? (
        <p className="text-muted-foreground mt-3 text-sm">{t("hints")}</p>
      ) : null}
    </div>
  );
}
