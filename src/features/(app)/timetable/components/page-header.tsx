import { CalendarRange } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { getTerm } from "@/lib/mock/classes";
import { getBellSchedule } from "@/lib/mock/timetable";

import { HeaderActions } from "./header-actions";

async function Meta() {
  const [{ year, term }, bell, t, format] = await Promise.all([
    getTerm(),
    getBellSchedule(),
    getTranslations("Timetable"),
    getFormatter(),
  ]);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Badge variant="outline" className="text-muted-foreground rounded-md">
        <CalendarRange aria-hidden="true" />
        {t("term", { year, term: format.number(term) })}
      </Badge>
      <p className="text-muted-foreground text-xs">
        {t("updated", {
          time: format.dateTime(new Date(`${bell.updatedAt}:00Z`), {
            weekday: "short",
            day: "numeric",
            month: "short",
            hour: "numeric",
            minute: "2-digit",
            timeZone: "UTC",
          }),
        })}
      </p>
    </div>
  );
}

/** Title, one line of context, the term, when it was last changed and the actions. */
export async function PageHeader({ showExport }: { showExport: boolean }) {
  const t = await getTranslations("Timetable");
  return (
    <header className="flex flex-wrap items-start justify-between gap-3 print:hidden">
      <div className="grid gap-1">
        <h1 className="text-2xl font-semibold">{t("title")}</h1>
        <p className="text-muted-foreground text-sm">{t("description")}</p>
        <div className="pt-1">
          <Suspense fallback={<Skeleton className="h-5 w-56" />}>
            <Meta />
          </Suspense>
        </div>
      </div>
      <HeaderActions showExport={showExport} />
    </header>
  );
}
