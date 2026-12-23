"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  LOW_READ_RATE,
  type SectionEngagement,
} from "@/lib/mock/notices-shared";

/** Parents' read rate by section, as bars. The list is the text alternative: every value is written out. */
export function Engagement({ data }: { data: SectionEngagement[] }) {
  const t = useTranslations("Notices.engagement");
  const f = useFormatter();
  const [shown, setShown] = useState(true);
  const pct = (n: number) =>
    f.number(n, { style: "percent", maximumFractionDigits: 0 });
  const low = data.filter((d) => d.rate !== null && d.rate < LOW_READ_RATE);
  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>
          {t("description", { rate: pct(LOW_READ_RATE), count: low.length })}
        </CardDescription>
        <CardAction>
          <Button
            variant="ghost"
            size="sm"
            aria-expanded={shown}
            aria-controls="engagement-list"
            onClick={() => setShown((s) => !s)}
          >
            {shown ? (
              <ChevronUp aria-hidden="true" />
            ) : (
              <ChevronDown aria-hidden="true" />
            )}
            {shown ? t("hide") : t("show")}
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent id="engagement-list" hidden={!shown}>
        {data.every((d) => d.rate === null) ? (
          <p className="text-muted-foreground text-sm">{t("empty")}</p>
        ) : (
          <ul className="grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
            {data.map((d) => {
              const isLow = d.rate !== null && d.rate < LOW_READ_RATE;
              return (
                <li
                  key={d.sectionId}
                  className="flex items-center gap-3 text-sm"
                >
                  <span className="w-12 shrink-0 tabular-nums">{d.label}</span>
                  <span
                    aria-hidden="true"
                    className="bg-muted relative h-2.5 flex-1 overflow-hidden rounded-full"
                  >
                    <span
                      className={`absolute inset-y-0 start-0 rounded-full ${isLow ? "bg-warning" : "bg-primary"}`}
                      style={{ width: `${Math.round((d.rate ?? 0) * 100)}%` }}
                    />
                    <span
                      className="bg-foreground/60 absolute inset-y-0 w-px"
                      style={{ insetInlineStart: `${LOW_READ_RATE * 100}%` }}
                    />
                  </span>
                  <span className="w-24 shrink-0 text-end tabular-nums">
                    {d.rate === null ? "—" : pct(d.rate)}
                    {isLow ? (
                      <span className="text-warning ms-1 text-xs font-medium">
                        {t("low")}
                      </span>
                    ) : null}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
