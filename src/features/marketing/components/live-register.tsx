"use client";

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

export function LiveRegister({ showHints = false }: { showHints?: boolean }) {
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
    <div className="w-full min-w-0">
      <div className="bg-background rounded-lg border">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
          <h2 className="text-lg font-semibold">{t("heading")}</h2>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              className="border-input h-auto min-h-11 whitespace-normal"
              onClick={() => update(ALL_PRESENT)}
            >
              {t("markAll")}
            </Button>
            <Button
              variant="ghost"
              className="h-auto min-h-11"
              onClick={() => update(INITIAL_MARKS)}
            >
              {t("reset")}
            </Button>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="text-muted-foreground flex gap-3 border-b px-4 py-2 text-sm"
        >
          <span className="w-8">{t("roll")}</span>
          <span>{t("name")}</span>
          <span className="ms-auto">{t("status")}</span>
        </div>

        <ul>
          {SAMPLE_STUDENTS.map((student, row) => {
            const nameId = `${id}-${student.id}`;
            return (
              <li
                key={student.id}
                className="@container border-b px-4 py-2 last:border-b-0"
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
                  <div className="grid grid-cols-4 gap-1">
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
                              "peer-focus-visible:outline-ring pointer-events-none flex min-h-11 min-w-11 flex-col items-center justify-center gap-0.5 rounded-sm border-2 border-transparent px-1.5 text-center text-xs leading-tight peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 [&:lang(ur)]:text-sm [&:lang(ur)]:leading-normal",
                              checked
                                ? cn(
                                    "border-current font-semibold",
                                    STATUS_TONE[status],
                                    !touched && "register-in",
                                  )
                                : "text-muted-foreground peer-hover:bg-muted",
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
                            {t(`statuses.${status}`)}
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

        <p className="bg-muted rounded-b-lg border-t px-4 py-3 font-medium">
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
