import { getTranslations } from "next-intl/server";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { getExamDays, getSnapshot } from "../../data/queries";
import { simulate } from "../../data/simulate";

import { CalendarView } from "./calendar-view";

/** The current month with today highlighted and exam days marked. */
export async function Calendar() {
  await simulate("calendar");
  const [{ today }, examDays, t] = await Promise.all([
    getSnapshot(),
    getExamDays(),
    getTranslations("Dashboard.calendar"),
  ]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>{t("description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <CalendarView today={today} examDays={examDays} />
        <p className="text-muted-foreground mt-3 flex items-center gap-2 text-xs">
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-current"
          />
          {t("exam")}
        </p>
      </CardContent>
    </Card>
  );
}
