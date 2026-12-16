"use client";

import { useLocale } from "next-intl";

import { Calendar as CalendarUi } from "@/components/ui/calendar";

// "2026-12-12" as a local date, so the day never shifts with the viewer's time zone.
const day = (iso: string) =>
  new Date(
    Number(iso.slice(0, 4)),
    Number(iso.slice(5, 7)) - 1,
    Number(iso.slice(8)),
  );

/** The month grid. Names come from Intl because react-day-picker has no Urdu locale. */
export function CalendarView({
  today,
  examDays,
}: {
  today: string;
  examDays: readonly string[];
}) {
  const locale = useLocale();
  const fmt = (options: Intl.DateTimeFormatOptions) => (date: Date) =>
    new Intl.DateTimeFormat(locale, options).format(date);

  return (
    <CalendarUi
      today={day(today)}
      defaultMonth={day(today)}
      weekStartsOn={0}
      dir={locale === "ur" ? "rtl" : "ltr"}
      modifiers={{ exam: examDays.map(day) }}
      modifiersClassNames={{
        exam: "after:absolute after:bottom-1 after:start-1/2 after:size-1.5 after:-translate-x-1/2 after:rounded-full after:bg-current rtl:after:translate-x-1/2",
      }}
      formatters={{
        formatCaption: fmt({ month: "long", year: "numeric" }),
        formatWeekdayName: fmt({ weekday: "short" }),
        formatDay: fmt({ day: "numeric" }),
      }}
      className="w-full p-0 [--cell-size:--spacing(10)]"
    />
  );
}
