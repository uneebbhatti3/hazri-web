import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

import { TEACHER_DAY } from "../../fixtures/product";

/** A teacher's periods for today, with the current one highlighted. */
export function TeacherDay({ className }: { className?: string }) {
  const t = useTranslations("Product");
  const d = useTranslations("Product.directory");

  return (
    <div
      className={cn(
        "bg-background text-foreground shadow-float w-full overflow-hidden rounded-xl border text-start",
        className,
      )}
    >
      <div className="border-b px-4 py-3">
        <p className="text-sm font-semibold">
          {d("dayTitle", { name: t("people.bilal") })}
        </p>
        <p className="text-muted-foreground text-xs">{d("dayDate")}</p>
      </div>
      <ol className="flex flex-col gap-1.5 p-3">
        {TEACHER_DAY.map((period) => {
          const now = "now" in period && period.now;
          return (
            <li
              key={period.time}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5",
                now
                  ? "bg-primary text-primary-foreground shadow-glow"
                  : "bg-muted",
              )}
            >
              <span className="w-12 text-xs font-medium tabular-nums">
                <bdi dir="ltr">{period.time}</bdi>
              </span>
              <span className="flex-1 text-sm font-medium">
                {t(`timetable.subjects.${period.subject}`)}
              </span>
              <span
                className={cn(
                  "text-xs",
                  now ? "text-white/85" : "text-muted-foreground",
                )}
              >
                {t("className", { name: period.className })}
              </span>
              {now ? (
                <span className="rounded-full bg-white/20 px-2 py-0.5 text-[0.6875rem] font-semibold">
                  {d("now")}
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
