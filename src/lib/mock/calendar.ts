// The school calendar: which days are school days. Sundays and the holidays below
// are not. Read by attendance, the dashboard and the timetable.
import { TODAY } from "./today.ts";

export type Holiday = { from: string; to: string; name: string };

/** Holidays in the academic year 2026-27, with the vacations. */
export const HOLIDAYS: readonly Holiday[] = [
  { from: "2026-05-01", to: "2026-05-01", name: "Labour Day" },
  { from: "2026-05-27", to: "2026-05-29", name: "Eid ul-Adha" },
  { from: "2026-06-01", to: "2026-07-31", name: "Summer vacation" },
  { from: "2026-08-14", to: "2026-08-14", name: "Independence Day" },
  { from: "2026-12-22", to: "2027-01-02", name: "Winter vacation" },
];

/** The academic year starts in April. */
export const YEAR_START = "2026-04-01";

const DAY = 86_400_000;
const at = (date: string) => Date.parse(`${date}T12:00:00Z`);
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);

/** The holiday a date falls in, or null. */
export const holidayOn = (date: string) =>
  HOLIDAYS.find((h) => date >= h.from && date <= h.to)?.name ?? null;

export const isSunday = (date: string) => new Date(at(date)).getUTCDay() === 0;

/** Why a date is not a school day: "Sunday" or the holiday's name; null for a school day. */
export const nonSchoolReason = (date: string) =>
  isSunday(date) ? "sunday" : holidayOn(date);

export const isSchoolDay = (date: string) => nonSchoolReason(date) === null;

// In development MOCK_NOW can move "now" past the data's today, to check later days.
const NOW_DATE = (
  process.env.NODE_ENV === "development" ? process.env.MOCK_NOW : undefined
)?.slice(0, 10);
const END =
  NOW_DATE && /^\d{4}-\d{2}-\d{2}$/.test(NOW_DATE) && NOW_DATE > TODAY
    ? NOW_DATE
    : TODAY;

/** Every school day from the start of the academic year to today (or a later mock now), oldest first. */
export const YEAR_SCHOOL_DAYS: readonly string[] = (() => {
  const out: string[] = [];
  for (let t = at(YEAR_START); t <= at(END); t += DAY) {
    if (isSchoolDay(iso(t))) out.push(iso(t));
  }
  return out;
})();
const INDEX = new Map(YEAR_SCHOOL_DAYS.map((d, i) => [d, i]));
const TODAY_INDEX = YEAR_SCHOOL_DAYS.filter((d) => d <= TODAY).length - 1;

/** School days from this date to today (0 for today, negative after it), or null for a non-school day. */
export const schoolDaysBack = (date: string) => {
  const i = INDEX.get(date);
  return i === undefined ? null : TODAY_INDEX - i;
};

/** The `count` school days ending today, oldest first. */
export const lastSchoolDays = (count: number) =>
  YEAR_SCHOOL_DAYS.slice(Math.max(0, TODAY_INDEX + 1 - count), TODAY_INDEX + 1);

/** The nearest school day before or after a date (the date itself when it is one). */
export function nearestSchoolDay(date: string, step: 1 | -1) {
  let t = at(date);
  for (let n = 0; n < 400; n++) {
    t += step * DAY;
    const d = iso(t);
    if (isSchoolDay(d)) return d;
  }
  return date;
}
