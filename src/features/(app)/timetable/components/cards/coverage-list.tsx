"use client";

import { CircleCheck, CircleX } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Coverage } from "@/lib/mock/timetable";
import { cn } from "@/lib/utils";

import { formatTime } from "../../lib/format";
import { useTimetableActions } from "../actions-provider";

/** The rows of the coverage panel, with their assign, change and remove actions. */
export function CoverageList({ rows }: { rows: Coverage[] }) {
  const t = useTranslations("Timetable.coverage");
  const format = useFormatter();
  const { permissions, open, preload } = useTimetableActions();

  return (
    <ul className="divide-border grid divide-y">
      {rows.map((r) => {
        const target = { sectionId: r.sectionId, day: r.day, period: r.period };
        const covered = Boolean(r.substituteId);
        return (
          <li
            key={`${r.sectionId}-${r.period}`}
            className="grid gap-2 py-3 sm:grid-cols-[8rem_1fr_auto] sm:items-center"
          >
            <div className="text-sm">
              <p className="font-medium tabular-nums">
                {formatTime(format, r.start)}–{formatTime(format, r.end)}
              </p>
              <p className="text-muted-foreground text-xs">
                {t("period", { n: r.period })}
                {r.timing === "now"
                  ? ` · ${t("now")}`
                  : r.timing === "past"
                    ? ` · ${t("past")}`
                    : ""}
              </p>
            </div>
            <div className="grid gap-1 text-sm">
              <p>
                <span className="font-medium">{r.label}</span> · {r.subject}
              </p>
              <p className="text-muted-foreground flex flex-wrap items-center gap-2 text-xs">
                {r.teacherName}
                <Badge className="rounded-md" variant="outline">
                  {t(r.reason)}
                </Badge>
              </p>
              <p
                className={cn(
                  "inline-flex items-center gap-1 text-xs font-medium",
                  covered ? "text-success" : "text-danger",
                )}
              >
                {covered ? (
                  <CircleCheck aria-hidden="true" className="size-3.5" />
                ) : (
                  <CircleX aria-hidden="true" className="size-3.5" />
                )}
                {covered
                  ? t("coveredBy", { name: r.substituteName ?? "" })
                  : t("notCovered")}
              </p>
            </div>
            {permissions.assignSubstitute ? (
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant={covered ? "outline" : "default"}
                  onClick={(e) =>
                    open({ type: "substitute", target }, e.currentTarget)
                  }
                  onPointerEnter={() => preload("substitute")}
                  onFocus={() => preload("substitute")}
                >
                  {covered ? t("change") : t("assign")}
                </Button>
                {covered ? (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={(e) =>
                      open(
                        {
                          type: "confirmRemove",
                          target,
                          label: `${r.label} · ${t("period", { n: r.period })}`,
                        },
                        e.currentTarget,
                      )
                    }
                    onPointerEnter={() => preload("confirmRemove")}
                  >
                    {t("remove")}
                  </Button>
                ) : null}
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
