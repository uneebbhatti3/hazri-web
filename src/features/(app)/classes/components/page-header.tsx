import { CalendarRange } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { getTerm } from "@/lib/mock/classes";

import { AddButtons } from "./add-buttons";

async function Term() {
  const [{ year, term }, t, format] = await Promise.all([
    getTerm(),
    getTranslations("Classes"),
    getFormatter(),
  ]);
  return (
    <Badge variant="outline" className="text-muted-foreground rounded-md">
      <CalendarRange aria-hidden="true" />
      {t("term", { year, term: format.number(term) })}
    </Badge>
  );
}

/** Title, one line of context, the term and the add actions. Renders without waiting for data. */
export async function PageHeader() {
  const t = await getTranslations("Classes");
  return (
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div className="grid gap-1">
        <h1 className="text-2xl font-semibold">{t("title")}</h1>
        <p className="text-muted-foreground text-sm">{t("description")}</p>
        <div className="pt-1">
          <Suspense fallback={<Skeleton className="h-5 w-40" />}>
            <Term />
          </Suspense>
        </div>
      </div>
      <AddButtons />
    </header>
  );
}
