// The mock clock. "Now" is the dashboard's snapshot time; in development
// MOCK_NOW=2026-12-14T08:15 moves it, to check other days and times.
import { SNAPSHOT_AT } from "./school.ts";
import { DAYS, toMinutes, type Day } from "./timetable-shared.ts";

export type Clock = {
  date: string;
  /** "HH:MM" */
  time: string;
  minutes: number;
  /** Null on Sunday, a day with no classes. */
  day: Day | null;
};

export function now(): Clock {
  const override =
    process.env.NODE_ENV === "development" ? process.env.MOCK_NOW : undefined;
  const at = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(override ?? "")
    ? override!
    : SNAPSHOT_AT;
  const date = at.slice(0, 10);
  const time = at.slice(11, 16);
  const weekday = new Date(`${date}T12:00:00Z`).getUTCDay(); // 0 = Sunday
  return {
    date,
    time,
    minutes: toMinutes(time),
    day: weekday === 0 ? null : DAYS[weekday - 1]!,
  };
}

export const dayOf = (date: string): Day | null => {
  const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
  return weekday === 0 ? null : DAYS[weekday - 1]!;
};
