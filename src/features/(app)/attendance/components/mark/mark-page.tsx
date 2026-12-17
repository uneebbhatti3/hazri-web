import { ArrowLeft, CalendarX } from "lucide-react";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { CardBoundary } from "@/components/(app)/card-boundary";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { can } from "@/config/permissions";
import { Link } from "@/i18n/navigation";
import { getRegister, getRoster } from "@/lib/mock/attendance";

import { parseParams, scope, type Params } from "../../lib/params";
import { AttendanceActionsProvider } from "../actions-provider";
import { BlankState } from "../blank-state";
import { RegisterGrid } from "../register/register-grid";
import { ChartSkeleton, TableSkeleton } from "../skeleton/skeletons";

import { MarkForm } from "./mark-form";

async function Form({ sectionId, date }: { sectionId: string; date: string }) {
  const roster = await getRoster(sectionId, date, scope);
  if (!roster) notFound();
  // Keyed by the save time, so the form starts from what was saved.
  return <MarkForm key={roster.markedAt ?? "new"} roster={roster} />;
}

async function Month({ sectionId, date }: { sectionId: string; date: string }) {
  const [register, t] = await Promise.all([
    getRegister(sectionId, date.slice(0, 7), scope),
    getTranslations("Attendance.markPage"),
  ]);
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("monthTitle")}</CardTitle>
      </CardHeader>
      <CardContent>
        {register ? (
          <RegisterGrid register={register} />
        ) : (
          <BlankState
            icon={CalendarX}
            heading={t("emptyTitle")}
            description={t("emptyDescription")}
          />
        )}
      </CardContent>
    </Card>
  );
}

async function Content({
  params,
  searchParams,
}: {
  params: Promise<{ sectionId: string }>;
  searchParams: Promise<Params>;
}) {
  const [{ sectionId }, p, t] = await Promise.all([
    params,
    searchParams.then(parseParams),
    getTranslations("Attendance.markPage"),
  ]);
  return (
    <>
      <header className="grid gap-3">
        <Button
          variant="ghost"
          size="sm"
          className="w-fit"
          render={<Link href="/attendance" />}
        >
          <ArrowLeft aria-hidden="true" className="rtl:rotate-180" />
          {t("back")}
        </Button>
        <h1 className="text-2xl font-semibold">{t("title")}</h1>
      </header>
      <CardBoundary>
        <Suspense fallback={<TableSkeleton />}>
          <Form sectionId={sectionId} date={p.date} />
        </Suspense>
      </CardBoundary>
      <CardBoundary>
        <Suspense fallback={<ChartSkeleton />}>
          <Month sectionId={sectionId} date={p.date} />
        </Suspense>
      </CardBoundary>
    </>
  );
}

/** Mark one section's attendance for a day, with the rest of the month below it. */
export function MarkPage({
  params,
  searchParams,
}: {
  params: Promise<{ sectionId: string }>;
  searchParams: Promise<Params>;
}) {
  return (
    <AttendanceActionsProvider
      permissions={{
        mark: can("attendance.mark"),
        export: can("attendance.export"),
      }}
      today={parseParams({}).today}
    >
      <div className="grid gap-4">
        <Suspense fallback={<TableSkeleton />}>
          <Content params={params} searchParams={searchParams} />
        </Suspense>
      </div>
    </AttendanceActionsProvider>
  );
}
