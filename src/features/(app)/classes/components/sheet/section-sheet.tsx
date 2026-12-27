import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { getSectionBrief } from "@/lib/mock/classes";

import { parseParams, type Params } from "../../lib/filters";
import { SheetBodySkeleton, SheetTitleSkeleton } from "../skeleton/skeletons";

import {
  AttendanceTab,
  FeesTab,
  OverviewTab,
  StudentsTab,
  SubjectsTab,
} from "./tabs";
import { SheetFrame } from "./sheet-frame";

async function Title({ id }: { id: string }) {
  const [section, t] = await Promise.all([
    getSectionBrief(id),
    getTranslations("Classes.sheet"),
  ]);
  return (
    <span className="text-lg font-semibold">
      {section?.label ?? t("notFound")}
    </span>
  );
}

const TABS = {
  overview: OverviewTab,
  students: StudentsTab,
  subjects: SubjectsTab,
  attendance: AttendanceTab,
  fees: FeesTab,
};

/** The detail sheet for ?section=<id>. Nothing renders when no section is open. */
export async function SectionSheet({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const { section, tab } = parseParams(await searchParams);
  if (!section) return null;
  const Body = TABS[tab];
  return (
    <SheetFrame
      tab={tab}
      title={
        <Suspense fallback={<SheetTitleSkeleton />}>
          <Title id={section} />
        </Suspense>
      }
    >
      {/* Keyed so each tab shows its own skeleton while its data loads. */}
      <Suspense key={`${section}-${tab}`} fallback={<SheetBodySkeleton />}>
        <Body id={section} />
      </Suspense>
    </SheetFrame>
  );
}
