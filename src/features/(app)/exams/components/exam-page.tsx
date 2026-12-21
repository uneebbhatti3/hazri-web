import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Link } from "@/i18n/navigation";
import {
  getExamRow,
  marksMatrix,
  myResults,
  reportCard,
  resultSections,
  scheduleOf,
  tabulation,
} from "@/lib/mock/exams";
import {
  EXAMS_PERMISSIONS,
  ExamsError,
  type Actor,
  type Tab,
} from "@/lib/mock/exams-shared";

import { parseWorkspace, type Params } from "../lib/params";
import { getActor } from "../server/actor";
import { simulate } from "../server/simulate";

import { AnalysisTab } from "./analysis-tab";
import { ExamsActionsProvider } from "./exams-actions";
import { AccessDenied, Part } from "./exams-page";
import { MarksView } from "./marks-view";
import { Overlays } from "./overlays";
import { OwnCard } from "./own-card";
import { ResultsView } from "./results-view";
import { ScheduleViewPanel } from "./schedule-view";
import { ExamLoading, PanelSkeleton, RowsSkeleton } from "./skeletons";
import { StatusChip } from "./shared";
import { TabNav, WorkspaceActions } from "./workspace-actions";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Params>;
};

/** An unknown id, or an exam the signed-in person may not see, is the same not-found page. */
function orNotFound<T>(read: () => T): T {
  try {
    return read();
  } catch (e) {
    if (e instanceof ExamsError) notFound();
    throw e;
  }
}

/** One exam's workspace. The header renders at once; each tab streams in on its own. */
export function ExamPage(props: Props) {
  return (
    <Suspense fallback={<ExamLoading />}>
      <Host {...props} />
    </Suspense>
  );
}

async function Host({ params, searchParams }: Props) {
  const { id } = await params;
  const actor = getActor();
  const query = await searchParams;
  if (actor.studentIds !== null) {
    if (!actor.can("exams.view_own_result")) return <AccessDenied />;
    return <Own id={id} actor={actor} student={query.student} />;
  }
  if (!actor.can("exams.view")) return <AccessDenied />;

  const [t, tn] = await Promise.all([
    getTranslations("Exams"),
    getTranslations("AppNav"),
  ]);
  const exam = orNotFound(() => getExamRow(actor, id));
  const w = parseWorkspace(query);
  const teacher = actor.role === "teacher";
  const sections = resultSections(actor, id);
  const tabs: Tab[] = ["schedule", "marks"];
  if (!teacher || sections.length > 0) tabs.push("results");
  if (actor.can("exams.view_analysis")) tabs.push("analysis");
  const tab = tabs.includes(w.tab) ? w.tab : "schedule";
  const entries = teacher
    ? marksMatrix(actor, id).rows.flatMap((r) =>
        r.cells
          .filter((c) => c.mine && c.state !== "complete" && c.state !== "none")
          .map((c) => ({
            sectionId: r.sectionId,
            subject: c.subject,
            label: r.label,
          })),
      )
    : [];

  return (
    <ExamsActionsProvider
      permissions={EXAMS_PERMISSIONS.filter((p) => actor.can(p))}
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/dashboard" />}>
                {tn("dashboard")}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/exams" />}>
                {t("title")}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{exam.name}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div className="grid gap-2">
            <h1 className="text-2xl font-semibold">{exam.name}</h1>
            <StatusChip status={exam.status} />
          </div>
          <WorkspaceActions exam={exam} entries={entries} teacher={teacher} />
        </header>
        <TabNav id={id} tab={tab} tabs={tabs} />
        {tab === "schedule" ? (
          <Part fallback={<RowsSkeleton />}>
            <Schedule id={id} />
          </Part>
        ) : null}
        {tab === "marks" ? (
          <Part fallback={<RowsSkeleton />}>
            <Marks id={id} pendingOnly={w.pending} />
          </Part>
        ) : null}
        {tab === "results" ? (
          <Part fallback={<RowsSkeleton />}>
            <Results id={id} section={w.section} />
          </Part>
        ) : null}
        {tab === "analysis" ? (
          <Part fallback={<PanelSkeleton />}>
            <AnalysisTab id={id} />
          </Part>
        ) : null}
        <Overlays examId={id} entry={w.entry} card={w.card} />
      </div>
    </ExamsActionsProvider>
  );
}

async function Schedule({ id }: { id: string }) {
  await simulate();
  return <ScheduleViewPanel schedule={scheduleOf(getActor(), id)} />;
}

async function Marks({
  id,
  pendingOnly,
}: {
  id: string;
  pendingOnly: boolean;
}) {
  await simulate();
  return (
    <MarksView matrix={marksMatrix(getActor(), id)} pendingOnly={pendingOnly} />
  );
}

async function Results({ id, section }: { id: string; section: string }) {
  await simulate();
  const actor = getActor();
  const sections = resultSections(actor, id);
  const chosen = sections.find((s) => s.id === section) ?? sections[0];
  return (
    <ResultsView
      examId={id}
      sections={sections.map((s) => ({
        id: s.id,
        label: s.label,
        classTeacherName: s.classTeacherName ?? "",
      }))}
      sectionId={chosen?.id ?? ""}
      sheet={chosen ? tabulation(actor, id, chosen.id) : null}
    />
  );
}

/** A student or parent sees only their own report card for a published exam. */
async function Own({
  id,
  actor,
  student,
}: {
  id: string;
  actor: Actor;
  student: string | string[] | undefined;
}) {
  await simulate();
  const [t, tn] = await Promise.all([
    getTranslations("Exams"),
    getTranslations("AppNav"),
  ]);
  const kids = myResults(actor)
    .filter((r) => r.exam.id === id)
    .map((r) => ({ id: r.pupilId, name: r.pupilName }));
  if (kids.length === 0) notFound();
  const wanted = Array.isArray(student) ? student[0] : student;
  const pupil = kids.find((k) => k.id === wanted)?.id ?? kids[0]!.id;
  const card = orNotFound(() => reportCard(actor, id, pupil));
  return (
    <ExamsActionsProvider
      permissions={EXAMS_PERMISSIONS.filter((p) => actor.can(p))}
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/dashboard" />}>
                {tn("dashboard")}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/exams" />}>
                {t("ownTitle")}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{card.exam.name}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <h1 className="text-2xl font-semibold">{card.exam.name}</h1>
        <OwnCard card={card} kids={kids} />
      </div>
    </ExamsActionsProvider>
  );
}
