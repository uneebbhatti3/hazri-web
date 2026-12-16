import { Clock, TriangleAlert, School } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CardEmpty } from "@/components/(app)/card-empty";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

import { getClassAttendance } from "../../data/queries";
import { simulate } from "../../data/simulate";
import { LOW_ATTENDANCE } from "@/lib/mock/school";
import { ViewAll } from "../view-all";

/** Today's attendance per class with its strength; low classes carry a "Low" label, not just a colour. */
export async function ClassAttendance() {
  const forced = await simulate("classAttendance");
  const [classes, t, format] = await Promise.all([
    getClassAttendance(),
    getTranslations("Dashboard.classAttendance"),
    getFormatter(),
  ]);
  const percent = (n: number) =>
    format.number(n, { style: "percent", maximumFractionDigits: 0 });
  const marked = classes.filter((c) => c.marked);
  const present = marked.reduce((n, c) => n + c.present, 0);
  const total = marked.reduce((n, c) => n + c.strength, 0);

  if (forced || classes.length === 0) {
    return (
      <CardEmpty
        title={t("title")}
        heading={t("emptyTitle")}
        description={t("emptyDescription")}
        icon={School}
      />
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>
          {t("description", {
            present: format.number(present),
            total: format.number(total),
          })}
        </CardDescription>
        <CardAction>
          <ViewAll href="/attendance" permission="attendance.view" />
        </CardAction>
      </CardHeader>
      <CardContent className="grid gap-3">
        <p className="text-muted-foreground flex items-center gap-2 text-xs">
          <TriangleAlert aria-hidden="true" className="text-danger size-3.5" />
          {t("legend", { rate: percent(LOW_ATTENDANCE) })}
        </p>
        <ul className="grid gap-2.5">
          {classes.map((c) => {
            const rate = c.marked ? c.present / c.strength : 0;
            const low = c.marked && rate < LOW_ATTENDANCE;
            return (
              <li
                key={c.id}
                className="grid grid-cols-[5.5rem_1fr_auto] items-center gap-3 text-sm"
              >
                <div>
                  <div className="font-medium">
                    {t("class", { name: c.name })}
                  </div>
                  <div className="text-muted-foreground text-xs">
                    {t("strength", { count: c.strength })}
                  </div>
                </div>
                {c.marked ? (
                  <Progress
                    value={rate * 100}
                    aria-label={t("class", { name: c.name })}
                    className={cn(
                      low && "**:data-[slot=progress-indicator]:bg-danger",
                    )}
                  />
                ) : (
                  <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
                    <Clock aria-hidden="true" className="size-3.5" />
                    {t("notMarked")}
                  </span>
                )}
                {c.marked ? (
                  <div className="text-end">
                    <div className="flex items-center justify-end gap-1.5 tabular-nums">
                      {low && (
                        <span className="text-danger inline-flex items-center gap-0.5 text-xs font-medium">
                          <TriangleAlert
                            aria-hidden="true"
                            className="size-3"
                          />
                          {t("low")}
                        </span>
                      )}
                      {percent(rate)}
                    </div>
                    <div className="text-muted-foreground text-xs">
                      {t("absent", { count: c.strength - c.present })}
                    </div>
                  </div>
                ) : (
                  <span />
                )}
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}
