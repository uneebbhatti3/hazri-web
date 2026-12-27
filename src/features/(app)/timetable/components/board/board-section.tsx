import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { CardBoundary } from "@/components/(app)/card-boundary";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getSections, getTeachers } from "@/lib/mock/timetable";

import { parseParams, type Params } from "../../lib/params";
import { BoardSkeleton } from "../skeleton/skeletons";

import { SectionPicker, TeacherPicker, ViewSwitcher } from "./pickers";
import { SectionView, TeacherView, TodayView } from "./views";

async function SectionPickerLoader({ value }: { value: string | null }) {
  const sections = await getSections();
  return (
    <SectionPicker
      value={value ?? sections[0]?.id ?? null}
      sections={sections}
    />
  );
}

async function TeacherPickerLoader({ value }: { value: string | null }) {
  const teachers = await getTeachers();
  return (
    <TeacherPicker
      value={value ?? teachers[0]?.id ?? null}
      teachers={teachers}
    />
  );
}

/** The first section or teacher, when none is chosen yet. */
async function firstSection() {
  return (await getSections())[0]?.id ?? null;
}
async function firstTeacher() {
  return (await getTeachers())[0]?.id ?? null;
}

async function SectionBody({
  id,
  day,
  highlight,
}: Pick<Awaited<ReturnType<typeof parseParams>>, "day"> & {
  id: string | null;
  highlight: Parameters<typeof SectionView>[0]["highlight"];
}) {
  return (
    <SectionView
      id={id ?? (await firstSection())}
      day={day}
      highlight={highlight}
    />
  );
}

async function TeacherBody({
  id,
  day,
  highlight,
}: Pick<Awaited<ReturnType<typeof parseParams>>, "day"> & {
  id: string | null;
  highlight: Parameters<typeof TeacherView>[0]["highlight"];
}) {
  return (
    <TeacherView
      id={id ?? (await firstTeacher())}
      day={day}
      highlight={highlight}
    />
  );
}

/** The board: a view switcher, the pickers for the view, and only the active view's data. */
export async function BoardSection({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const p = parseParams(await searchParams);
  const t = await getTranslations("Timetable.board");
  const print = `@media print{@page{size:landscape;margin:10mm}}`;
  return (
    <Card id="board">
      <style>{print}</style>
      <CardHeader className="gap-3 print:hidden">
        <CardTitle>{t("title")}</CardTitle>
        <div className="flex flex-wrap items-center gap-3">
          <ViewSwitcher view={p.view} locked={Boolean(p.lock)} />
          {p.view === "section" && !p.lock ? (
            <Suspense fallback={<Skeleton className="h-9 w-40" />}>
              <SectionPickerLoader value={p.section} />
            </Suspense>
          ) : null}
          {p.view === "teacher" && !p.lock ? (
            <Suspense fallback={<Skeleton className="h-9 w-48" />}>
              <TeacherPickerLoader value={p.teacher} />
            </Suspense>
          ) : null}
        </div>
      </CardHeader>
      <CardContent>
        <CardBoundary>
          <Suspense fallback={<BoardSkeleton />}>
            {p.view === "today" ? <TodayView highlight={p.issue} /> : null}
            {p.view === "section" ? (
              <SectionBody id={p.section} day={p.day} highlight={p.issue} />
            ) : null}
            {p.view === "teacher" ? (
              <TeacherBody id={p.teacher} day={p.day} highlight={p.issue} />
            ) : null}
          </Suspense>
        </CardBoundary>
      </CardContent>
    </Card>
  );
}
