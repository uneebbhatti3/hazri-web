import { ArrowDown, ArrowUp, Check } from "lucide-react";
import { useTranslations } from "next-intl";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Summary = {
  subjects: {
    subject: string;
    teacherName: string;
    scheduled: number;
    required: number;
  }[];
};

/** Periods scheduled against required for each subject of a section; over and under carry an icon and a word. */
export function SubjectCoverage({ summary }: { summary: Summary }) {
  const t = useTranslations("Timetable.board.subjects");
  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>{t("description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="divide-border grid divide-y">
          {summary.subjects.map((s) => {
            const diff = s.scheduled - s.required;
            const Icon = diff === 0 ? Check : diff > 0 ? ArrowUp : ArrowDown;
            return (
              <li
                key={s.subject}
                className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2 text-sm"
              >
                <span className="min-w-32 font-medium">{s.subject}</span>
                <span className="text-muted-foreground flex-1">
                  {s.teacherName}
                </span>
                <span className="tabular-nums">
                  {t("scheduled", {
                    scheduled: s.scheduled,
                    required: s.required,
                  })}
                </span>
                <span
                  className={cn(
                    "inline-flex min-w-24 items-center gap-1 text-xs font-medium",
                    diff === 0 ? "text-success" : "text-warning",
                  )}
                >
                  <Icon aria-hidden="true" className="size-3.5" />
                  {diff === 0
                    ? t("ok")
                    : diff > 0
                      ? t("over", { count: diff })
                      : t("under", { count: -diff })}
                </span>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}
