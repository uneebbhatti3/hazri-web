"use client";

import { Check, Clock, Minus, Plane, X } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { createContext, useContext } from "react";
import type { DayButton } from "react-day-picker";

import { Calendar, CalendarDayButton } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import type { DayStatus } from "@/lib/mock/students-shared";

const MARK = {
  present: Check,
  late: Clock,
  absent: X,
  leave: Plane,
  notMarked: Minus,
  none: Minus,
} as const;
const Statuses = createContext<Map<string, DayStatus>>(new Map());

// "2026-12-12" as a local date, so the day never shifts with the viewer's time zone.
const toDate = (iso: string) =>
  new Date(
    Number(iso.slice(0, 4)),
    Number(iso.slice(5, 7)) - 1,
    Number(iso.slice(8)),
  );
const key = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** A day with its status as an icon and, for screen readers, a word. */
function StatusDay(props: React.ComponentProps<typeof DayButton>) {
  const status = useContext(Statuses).get(key(props.day.date));
  const t = useTranslations("Students.profile.attendance.status");
  const format = useFormatter();
  const Icon = status ? MARK[status] : null;
  const label = format.dateTime(props.day.date, {
    day: "numeric",
    month: "long",
  });
  return (
    <CalendarDayButton
      {...props}
      aria-label={status ? `${label}, ${t(status)}` : label}
    >
      {props.children}
      {Icon ? (
        <Icon
          aria-hidden="true"
          className={cn("size-3", status === "leave" && "text-gold")}
        />
      ) : null}
    </CalendarDayButton>
  );
}

/** This month's attendance: present, late, absent and not marked, each with an icon and a word in the legend. */
export function AttendanceCalendar({
  today,
  days,
}: {
  today: string;
  days: { date: string; status: DayStatus }[];
}) {
  const locale = useLocale();
  const t = useTranslations("Students.profile.attendance.status");
  const fmt = (options: Intl.DateTimeFormatOptions) => (date: Date) =>
    new Intl.DateTimeFormat(locale, options).format(date);
  const map = new Map(days.map((d) => [d.date, d.status]));
  return (
    <div className="grid gap-3">
      <Statuses.Provider value={map}>
        <Calendar
          today={toDate(today)}
          defaultMonth={toDate(today)}
          weekStartsOn={0}
          hideNavigation
          showOutsideDays={false}
          dir={locale === "ur" ? "rtl" : "ltr"}
          components={{ DayButton: StatusDay }}
          formatters={{
            formatCaption: fmt({ month: "long", year: "numeric" }),
            formatWeekdayName: fmt({ weekday: "short" }),
            formatDay: fmt({ day: "numeric" }),
          }}
          className="w-full p-0 [--cell-size:--spacing(10)]"
        />
      </Statuses.Provider>
      <ul className="text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 text-xs">
        {(["present", "late", "absent", "leave", "notMarked"] as const).map(
          (s) => {
            const Icon = MARK[s];
            return (
              <li key={s} className="flex items-center gap-1">
                <Icon
                  aria-hidden="true"
                  className={cn("size-3", s === "leave" && "text-gold")}
                />
                {t(s)}
              </li>
            );
          },
        )}
      </ul>
    </div>
  );
}
