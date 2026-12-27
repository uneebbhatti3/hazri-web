import { UserX } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import { CardEmpty } from "@/components/(app)/card-empty";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Link } from "@/i18n/navigation";
import { listAccounts, listRoles } from "@/lib/mock/roles";
import type { PeopleFilters } from "@/lib/mock/roles-shared";

import { rolesHref } from "../../lib/params";

import { PeopleToolbar } from "./people-toolbar";
import { RowActions } from "./row-actions";

export const peopleQuery = (f: PeopleFilters) => ({
  view: "people",
  q: f.q,
  roleFilter: f.role,
  status: f.status,
  flag: f.flag,
  staff: f.staff,
  sort: f.sort === "name" ? "" : f.sort,
  dir: f.dir === "asc" ? "" : f.dir,
  pageSize: f.pageSize === 10 ? "" : f.pageSize,
});

/** Everyone with an account: filtered, sorted and paged on the server. */
export async function PeopleView({ filters }: { filters: PeopleFilters }) {
  const [data, roles, t, tr, format] = await Promise.all([
    listAccounts(filters),
    listRoles(),
    getTranslations("Roles.people"),
    getTranslations("Roles.roles"),
    getFormatter(),
  ]);
  const date = (iso: string) =>
    format.dateTime(new Date(iso), {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Karachi",
    });
  const pages = Math.max(1, Math.ceil(data.total / data.pageSize));
  const from = (data.page - 1) * data.pageSize + 1;
  const to = Math.min(data.page * data.pageSize, data.total);
  const roleName = (id: string, fallback: string) =>
    roles.find((r) => r.id === id)?.kind === "system"
      ? tr(`systemNames.${id}` as never)
      : fallback;
  const pageHref = (page: number) =>
    rolesHref({ ...peopleQuery(filters), page }) + "#list";
  return (
    <div id="list" className="grid gap-3">
      <PeopleToolbar
        filters={filters}
        roles={roles.map((r) => ({
          id: r.id,
          name:
            r.kind === "system" ? tr(`systemNames.${r.id}` as never) : r.name,
        }))}
      />
      {data.total === 0 ? (
        <CardEmpty
          title={t("title")}
          heading={t("noResultsTitle")}
          description={t("noResultsDescription")}
          icon={UserX}
        >
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/roles?view=people#list" />}
          >
            {t("clearFilters")}
          </Button>
        </CardEmpty>
      ) : (
        <Card>
          <CardContent className="grid gap-3 p-0 sm:p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">{t("person")}</TableHead>
                  <TableHead scope="col">{t("role")}</TableHead>
                  <TableHead scope="col">{t("status")}</TableHead>
                  <TableHead scope="col">{t("lastActive")}</TableHead>
                  <TableHead scope="col" className="text-end">
                    {t("actions")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.rows.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>
                      <span className="block font-medium">
                        {r.name}
                        {r.self ? ` (${t("you")})` : ""}
                      </span>
                      <span className="text-muted-foreground block text-xs">
                        {r.email}
                      </span>
                      <span className="text-muted-foreground block text-xs">
                        {r.staffId ? t("linkedStaff") : t("notStaff")}
                      </span>
                    </TableCell>
                    <TableCell>{roleName(r.roleId, r.roleName)}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          r.status === "active" ? "secondary" : "outline"
                        }
                      >
                        {t(`statuses.${r.status}`)}
                      </Badge>
                      {r.expired ? (
                        <span className="text-muted-foreground block text-xs">
                          {t("expired")}
                        </span>
                      ) : null}
                      {r.stale ? (
                        <span className="text-muted-foreground block text-xs">
                          {t("stale")}
                        </span>
                      ) : null}
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {r.lastActive ? date(r.lastActive) : t("never")}
                    </TableCell>
                    <TableCell className="text-end">
                      <RowActions account={r} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <nav
              aria-label={t("pages")}
              className="flex flex-wrap items-center justify-between gap-3 border-t p-3"
            >
              <p className="text-muted-foreground text-sm tabular-nums">
                {t("showing", {
                  from: format.number(from),
                  to: format.number(to),
                  total: format.number(data.total),
                })}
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
