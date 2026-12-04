import { Award, Trophy } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

import { EXAM } from "../../fixtures/product";

/** A student's mid-term result with a small marks chart. */
export function ExamResultCard({
  className,
  compact = false,
}: {
  className?: string;
  /** Marks only, for narrow cards. */
  compact?: boolean;
}) {
  const t = useTranslations("Product");
  const format = useFormatter();
  const total = EXAM.subjects.reduce((sum, s) => sum + s.marks, 0);
  const max = EXAM.max * EXAM.subjects.length;
  const best = Math.max(...EXAM.subjects.map((s) => s.marks));

  return (
    <div
      role="group"
      aria-label={t("exam.label")}
      className={cn(
        "bg-background text-foreground w-full rounded-xl border text-start text-sm",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3 border-b p-4">
        <div>
          <p className="font-semibold">{t("exam.title")}</p>
          <p className="text-muted-foreground text-xs">
            {t("people.zara")} · <bdi>{t("className", { name: "5-A" })}</bdi> ·{" "}
            {t("exam.term")}
          </p>
        </div>
        <span className="bg-primary text-primary-foreground shadow-glow flex size-11 shrink-0 flex-col items-center justify-center rounded-xl leading-none">
          <span className="text-[0.625rem] opacity-85">{t("exam.grade")}</span>
          <span className="text-lg font-bold">{EXAM.grade}</span>
        </span>
      </div>

      <div
        className={cn("grid gap-4 p-4", !compact && "sm:grid-cols-[1fr_auto]")}
      >
        <table className="w-full">
          <thead className="sr-only">
            <tr>
              <th scope="col">{t("exam.subject")}</th>
              <th scope="col">{t("exam.marks")}</th>
            </tr>
          </thead>
          <tbody>
            {EXAM.subjects.map((subject) => (
              <tr key={subject.id}>
                <th scope="row" className="py-1 pe-3 text-start font-normal">
                  {t(`exam.subjects.${subject.id}`)}
                </th>
                <td className="w-full py-1">
                  <span className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="bg-muted h-2 flex-1 overflow-hidden rounded-full"
                    >
                      <span
                        style={{ width: `${subject.marks}%` }}
                        className={cn(
                          "block h-full rounded-full",
                          subject.marks === best ? "bg-primary" : "bg-sky-3",
                        )}
                      />
                    </span>
                    <span className="w-14 text-end font-medium tabular-nums">
                      <bdi dir="ltr">
                        {t("exam.outOf", {
                          marks: subject.marks,
                          max: EXAM.max,
                        })}
                      </bdi>
                    </span>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <dl
          className={cn(
            "grid grid-cols-3 gap-2",
            compact ? "hidden" : "sm:w-32 sm:grid-cols-1",
          )}
        >
          <div className="bg-muted rounded-lg p-2.5">
            <dt className="text-muted-foreground text-xs">{t("exam.total")}</dt>
            <dd className="font-semibold tabular-nums">
              <bdi dir="ltr">{t("exam.outOf", { marks: total, max })}</bdi>
            </dd>
          </div>
          <div className="bg-muted rounded-lg p-2.5">
            <dt className="text-muted-foreground text-xs">
              {t("exam.percentage")}
            </dt>
            <dd className="font-semibold tabular-nums">
              {t("percent", {
                value: format.number((total / max) * 100, {
                  maximumFractionDigits: 1,
                }),
              })}
            </dd>
          </div>
          <div className="bg-primary-soft text-primary rounded-lg p-2.5">
            <dt className="flex items-center gap-1 text-xs">
              <Trophy aria-hidden="true" className="size-3" />
              {t("exam.position")}
            </dt>
            <dd className="flex items-center gap-1 font-semibold">
              <Award aria-hidden="true" className="size-3.5" />
              {t("exam.positionValue")}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
