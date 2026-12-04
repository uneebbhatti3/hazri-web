import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

import { TIMETABLE } from "../../fixtures/product";

const SUBJECT_TONE: Record<string, string> = {
  english: "bg-primary-soft text-primary",
  maths: "bg-sky-2 text-primary-deep",
  urdu: "bg-success/10 text-success",
  science: "bg-warning/10 text-warning",
  islamiyat: "bg-muted text-foreground",
  social: "bg-muted text-foreground",
  computer: "bg-primary-soft text-primary",
  art: "bg-warning/10 text-warning",
  games: "bg-success/10 text-success",
};

/** A compact weekly grid. The current period is the solid blue cell. */
export function TimetableGrid({ className }: { className?: string }) {
  const t = useTranslations("Product.timetable");

  return (
    <div
      className={cn(
        "bg-background w-full rounded-xl border p-3 text-start text-xs",
        className,
      )}
    >
      <p className="mb-2 flex items-center justify-between px-1 text-sm font-semibold">
        {t("title")}
        <span className="text-muted-foreground text-xs font-normal">
          {t("week")}
        </span>
      </p>
      <table className="w-full table-fixed border-separate border-spacing-1">
        <caption className="sr-only">{t("label")}</caption>
        <thead>
          <tr>
            <th scope="col" className="w-11">
              <span className="sr-only">{t("period")}</span>
            </th>
            {TIMETABLE.days.map((day) => (
              <th
                key={day}
                scope="col"
                className="text-muted-foreground pb-1 font-medium"
              >
                {t(`days.${day}`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {TIMETABLE.grid.map((row, period) => (
            <tr key={TIMETABLE.times[period]}>
              <th
                scope="row"
                className="text-muted-foreground text-start font-normal tabular-nums"
              >
                {TIMETABLE.times[period]}
              </th>
              {row.map((subject, day) => {
                const now =
                  TIMETABLE.now.day === day && TIMETABLE.now.period === period;
                return (
                  <td
                    key={TIMETABLE.days[day]}
                    className={cn(
                      "truncate rounded-md px-1.5 py-2 text-center font-medium",
                      now
                        ? "bg-primary text-primary-foreground shadow-glow"
                        : SUBJECT_TONE[subject],
                    )}
                  >
                    {t(`subjects.${subject}`)}
                    {now ? (
                      <span className="sr-only"> ({t("now")})</span>
                    ) : null}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
