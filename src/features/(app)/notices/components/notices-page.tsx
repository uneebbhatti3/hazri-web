import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { Forbidden } from "@/components/(app)/route-guard";
import { can } from "@/config/permissions";

import { parseParams, type Params } from "../lib/params";

import { NoticeActionsProvider } from "./actions-provider";
import { Attention } from "./manager/attention";
import { EngagementSection } from "./manager/engagement-section";
import { ExportButton } from "./manager/export-button";
import { HeaderActions } from "./manager/header-actions";
import { NoticesView } from "./manager/notices-view";
import { Summary } from "./manager/summary";
import { Part } from "./part";
import { BoardView } from "./reader/board-view";
import {
  BoardSkeleton,
  EngagementSkeleton,
  PageSkeleton,
  PanelSkeleton,
  TableSkeleton,
} from "./skeleton/skeletons";

async function Manager({ searchParams }: { searchParams: Promise<Params> }) {
  const p = parseParams(await searchParams);
  const t = await getTranslations("Notices");
  return (
    <>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid gap-1">
          <h1 className="text-2xl font-semibold">{t("title")}</h1>
          <p className="text-muted-foreground text-sm">{t("description")}</p>
        </div>
        <HeaderActions>
          <ExportButton filters={p.filters} />
        </HeaderActions>
      </header>
      <Summary />
      <Part fallback={<PanelSkeleton />}>
        <Attention />
      </Part>
      <Part fallback={<EngagementSkeleton />}>
        <EngagementSection />
      </Part>
      <Part fallback={<TableSkeleton />}>
        <NoticesView filters={p.filters} />
      </Part>
    </>
  );
}

async function Reader({ searchParams }: { searchParams: Promise<Params> }) {
  const p = parseParams(await searchParams);
  const t = await getTranslations("Notices");
  return (
    <>
      <header className="grid gap-1">
        <h1 className="text-2xl font-semibold">{t("title")}</h1>
        <p className="text-muted-foreground text-sm">
          {t("readerDescription")}
        </p>
      </header>
      <Part fallback={<BoardSkeleton />}>
        <BoardView filters={p.board} />
      </Part>
    </>
  );
}

/** The notices page. A manager sees the table; everyone else sees the board of notices for them. */
export function NoticesPage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  // Hiding is not security: the API will check the same permissions.
  if (!can("notices.view")) return <Forbidden />;
  const manager = can("notices.create");
  return (
    <NoticeActionsProvider
      manager={manager}
      permissions={{
        create: can("notices.create"),
        update: can("notices.update"),
        publish: can("notices.publish"),
        delete: can("notices.delete"),
        dues: can("notices.target_by_dues"),
        readStatus: can("notices.view_read_status"),
        exportRecipients: can("notices.export_recipients"),
      }}
    >
      <div className="grid gap-4">
        <Suspense fallback={<PageSkeleton />}>
          {manager ? (
            <Manager searchParams={searchParams} />
          ) : (
            <Reader searchParams={searchParams} />
          )}
        </Suspense>
      </div>
    </NoticeActionsProvider>
  );
}
