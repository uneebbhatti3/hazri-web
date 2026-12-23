import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { Forbidden } from "@/components/(app)/route-guard";
import { can } from "@/config/permissions";

import { parseParams, type Params } from "../lib/params";

import { RolesActionsProvider } from "./actions-provider";
import { ActivityView } from "./activity/activity-view";
import { Attention } from "./attention";
import { HeaderActions } from "./header-actions";
import { MatrixView } from "./matrix/matrix-view";
import { Part } from "./part";
import { PeopleView } from "./people/people-view";
import { RolesView } from "./roles/roles-view";
import {
  AttentionSkeleton,
  MatrixSkeleton,
  PageSkeleton,
  RoleCardsSkeleton,
  TableSkeleton,
} from "./skeleton/skeletons";
import { Summary } from "./summary";
import { ViewNav } from "./view-nav";

async function Content({ searchParams }: { searchParams: Promise<Params> }) {
  const p = parseParams(await searchParams);
  const t = await getTranslations("Roles");
  const manageRoles = can("roles.manage");
  return (
    <>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid gap-1">
          <h1 className="text-2xl font-semibold">{t("title")}</h1>
          <p className="text-muted-foreground text-sm">{t("description")}</p>
        </div>
        <HeaderActions />
      </header>
      <ViewNav view={p.view} />
      <Summary />
      <Part fallback={<AttentionSkeleton />}>
        <Attention />
      </Part>
      {p.view === "roles" ? (
        <Part fallback={<RoleCardsSkeleton />}>
          <RolesView canManage={manageRoles} />
        </Part>
      ) : p.view === "matrix" ? (
        <Part fallback={<MatrixSkeleton />}>
          <MatrixView filters={p.matrix} />
        </Part>
      ) : p.view === "people" ? (
        <Part fallback={<TableSkeleton />}>
          <PeopleView filters={p.people} />
        </Part>
      ) : (
        <Part fallback={<TableSkeleton />}>
          <ActivityView filters={p.activity} />
        </Part>
      )}
    </>
  );
}

/** The roles and access page. Owner only; the shell renders at once and every part streams in. */
export function RolesPage({ searchParams }: { searchParams: Promise<Params> }) {
  // Hiding is not security: the API will check the same permissions.
  if (!can("roles.view")) return <Forbidden />;
  return (
    <RolesActionsProvider
      permissions={{
        manageRoles: can("roles.manage"),
        manageUsers: can("users.manage"),
      }}
    >
      <div className="grid gap-4">
        <Suspense fallback={<PageSkeleton />}>
          <Content searchParams={searchParams} />
        </Suspense>
      </div>
    </RolesActionsProvider>
  );
}
