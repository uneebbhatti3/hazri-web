import type { Day } from "@/lib/mock/timetable-shared";

type Fmt = {
  dateTime(
    value: Date,
    options:
      | { hour: "numeric"; minute: "2-digit"; timeZone: "UTC" }
      | { weekday: "short" | "long"; timeZone: "UTC" },
  ): string;
};

/** "08:40" in the reader's locale. */
export const formatTime = (format: Fmt, time: string) =>
  format.dateTime(new Date(`1970-01-01T${time}:00Z`), {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  });

// Any week will do: only the weekday name is used.
const REFERENCE: Record<Day, string> = {
  mon: "2026-12-07",
  tue: "2026-12-08",
  wed: "2026-12-09",
  thu: "2026-12-10",
  fri: "2026-12-11",
  sat: "2026-12-12",
};

export const formatDay = (
  format: Fmt,
  day: Day,
  style: "short" | "long" = "short",
) =>
  format.dateTime(new Date(`${REFERENCE[day]}T12:00:00Z`), {
    weekday: style,
    timeZone: "UTC",
  });
