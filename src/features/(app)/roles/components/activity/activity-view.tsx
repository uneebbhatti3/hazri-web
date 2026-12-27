import { History, Minus, Plus } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import { CardEmpty } from "@/components/(app)/card-empty";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { getAuditActors, listAudit } from "@/lib/mock/roles";
import { messageKey, type ActivityFilters } from "@/lib/mock/roles-shared";

import { rolesHref } from "../../lib/params";

import { ActivityToolbar } from "./activity-toolbar";

const query = (f: ActivityFilters) => ({
  view: "activity",
  module: f.module,
  type: f.type,
  actor: f.actor,
  from: f.from,
  to: f.to,
  pageSize: f.pageSize === 10 ? "" : f.pageSize,
});

/** The audit log, newest first. Events are written by every change and can never be edited. */
export async function ActivityView({ filters }: { filters: ActivityFilters }) {
  const [data, actors, t, tp, tr, ts, format] = await Promise.all([
    listAudit(filters),
    getAuditActors(),
    getTranslations("Roles.activity"),
    getTranslations("Roles.permissions"),
    getTranslations("Roles.roles"),
    getTranslations("School"),
    getFormatter(),
  ]);
  const when = (iso: string) =>
    format.dateTime(new Date(iso), {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZone: "Asia/Karachi",
    });
  const label = (key: string) => tp(`${messageKey(key)}.label` as never);
  const roleName = (name: string | null) =>
    name && name.toLowerCase() in SYSTEM
      ? tr(`systemNames.${name.toLowerCase()}` as never)
      : name;
  const pages = Math.max(1, Math.ceil(data.total / data.pageSize));
  const pageHref = (page: number) =>
    rolesHref({ ...query(filters), page }) + "#list";
  return (
    <div id="list" className="grid gap-3">
      <ActivityToolbar filters={filters} actors={actors} />
      {data.total === 0 ? (
        <CardEmpty
          title={t("title")}
          heading={t("noResultsTitle")}
          description={t("noResultsDescription")}
          icon={History}
        />
      ) : (
        <Card>
          <CardContent className="grid gap-0 p-0">
            <ol className="divide-y">
              {data.rows.map((e) => (
                <li key={e.id} className="grid gap-1 p-4 text-sm">
                  <p>
                    <span className="font-medium">{e.actorName}</span>{" "}
                    {t(`events.${e.action}`, {
                      target:
                        e.targetType === "school"
                          ? ts(`sections.${e.targetId}` as never)
                          : e.targetName,
                      from: roleName(e.fromRole) ?? "",
                      to: roleName(e.toRole) ?? "",
                    })}
                  </p>
                  <p className="text-muted-foreground text-xs">{when(e.at)}</p>
                  {e.changes.length > 0 ? (
                    <ul className="mt-1 grid gap-0.5 text-xs">
                      {e.changes.map((c) => (
                        <li key={c.field}>
                          <span className="font-medium">
                            {ts(`fields.${c.field}` as never)}
                          </span>
                          : {c.before || "—"} → {c.after || "—"}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {e.added.length + e.removed.length > 0 ? (
                    <ul className="mt-1 grid gap-0.5 text-xs">
                      {e.added.map((k) => (
                        <li key={`a-${k}`} className="flex items-center gap-1">
                          <Plus
                            aria-hidden="true"
                            className="text-success size-3"
                          />
                          <span className="sr-only">{t("added")}</span>
                          {label(k)}
                        </li>
                      ))}
                      {e.removed.map((k) => (
                        <li key={`r-${k}`} className="flex items-center gap-1">
                          <Minus
                            aria-hidden="true"
                            className="text-destructive size-3"
                          />
                          <span className="sr-only">{t("removed")}</span>
                          {label(k)}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              ))}
            </ol>
            <nav
              aria-label={t("pages")}
              className="flex flex-wrap items-center justify-between gap-3 border-t p-3"
            >
              <p className="text-muted-foreground text-sm tabular-nums">
                {t("total", { total: format.number(data.total) })}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={data.page <= 1}
                  nativeButton={false}
                  render={
                    <Link href={pageHref(data.page - 1)} scroll={false} />
                  }
                >
                  {t("previous")}
                </Button>
                <span className="text-sm tabular-nums">
                  {t("pageOf", { page: data.page, pages })}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={data.page >= pages}
                  nativeButton={false}
                  render={
                    <Link href={pageHref(data.page + 1)} scroll={false} />
                  }
                >
                  {t("next")}
                </Button>
              </div>
            </nav>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

const SYSTEM: Record<string, true> = {
  owner: true,
  principal: true,
  teacher: true,
  accountant: true,
  student: true,
  parent: true,
};
