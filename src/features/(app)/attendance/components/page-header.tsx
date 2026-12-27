import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";

import { attendanceHref } from "../lib/params";

import { DateControl } from "./date-control";
import { HeaderActions } from "./header-actions";

/** Title, date control, view switch and actions. Renders without waiting for data. */
export async function PageHeader({
  date,
  today,
  view,
  switchable,
}: {
  date: string;
  today: string;
  view: "overview" | "register";
  switchable: boolean;
}) {
  const t = await getTranslations("Attendance");
  return (
    <header className="grid gap-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid gap-1">
          <h1 className="text-2xl font-semibold">{t("title")}</h1>
          <p className="text-muted-foreground text-sm">{t("description")}</p>
        </div>
        <HeaderActions date={date} />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <DateControl date={date} today={today} />
        {switchable ? (
          <div
            role="group"
            aria-label={t("view")}
            className="flex gap-1 print:hidden"
          >
            {(["overview", "register"] as const).map((v) => (
              <Button
                key={v}
                size="sm"
                variant={view === v ? "default" : "outline"}
                aria-pressed={view === v}
                render={
                  <Link
                    href={attendanceHref({
                      view: v,
                      date: date === today ? null : date,
                    })}
                    scroll={false}
                  />
                }
              >
                {t(`views.${v}`)}
              </Button>
            ))}
          </div>
        ) : null}
      </div>
    </header>
  );
}
