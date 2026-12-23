import { ArrowDown, ArrowUp, SearchX } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import { CardEmpty } from "@/components/(app)/card-empty";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Link } from "@/i18n/navigation";
import { getFilterOptions, listStaff } from "@/lib/mock/staff";
import { CONTRACT_SOON_DAYS, type Filters } from "@/lib/mock/staff-shared";

import { staffHref } from "../../lib/params";
import { Person } from "../person";
import { StatusBadge } from "../status-badge";

import { Toolbar } from "./toolbar";

const query = (f: Filters) => ({
  q: f.q,
  category: f.category,
  designation: f.designation,
  department: f.department,
  type: f.type,
  status: f.status,
  today: f.today,
  flag: f.flag,
  sort: f.sort,
  dir: f.dir,
  pageSize: f.pageSize,
});

/** The directory: the toolbar and one page of staff for the filters in the URL. */
export async function DirectoryTable({ filters }: { filters: Filters }) {
  const [data, options, t, format] = await Promise.all([
    listStaff(filters),
    getFilterOptions(),
    getTranslations("Staff.directory"),
    getFormatter(),
  ]);
  const date = (iso: string) =>
    format.dateTime(new Date(`${iso}T12:00:00Z`), {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  const sortHref = (sort: Filters["sort"]) =>
    staffHref({
      ...query(filters),
      sort,
      dir: filters.sort === sort && filters.dir === "asc" ? "desc" : "asc",
    }) + "#list";
  const pageHref = (page: number) =>
    staffHref({ ...query(filters), page }) + "#list";
  const from = (data.page - 1) * data.pageSize + 1;
  const to = Math.min(data.page * data.pageSize, data.total);

  const sortLink = (by: Filters["sort"], label: string) => {
    const on = filters.sort === by;
    return (
      <Link href={sortHref(by)} className="inline-flex items-center gap-1">
        {label}
        {on ? (
          filters.dir === "asc" ? (
            <ArrowUp aria-hidden="true" className="size-3" />
          ) : (
            <ArrowDown aria-hidden="true" className="size-3" />
          )
        ) : null}
      </Link>
    );
  };

  return (
    <div id="list" className="grid gap-3">
      <Toolbar
        filters={filters}
        designations={options.designations}
        departments={options.departments}
      />
      <Card>
        <CardHeader className="gap-1">
          <CardTitle>{t("title")}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          {data.total === 0 ? (
            <CardEmpty
              title={t("title")}
              heading={t("noResultsTitle")}
              description={t("noResultsDescription")}
              icon={SearchX}
            >
              <Button
                variant="outline"
                nativeButton={false}
                render={<Link href="/staff#list" />}
              >
                {t("clearFilters")}
              </Button>
            </CardEmpty>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead scope="col">
                      {sortLink("name", t("name"))}
                    </TableHead>
                    <TableHead scope="col">
                      {sortLink("designation", t("role"))}
                    </TableHead>
                    <TableHead scope="col">{t("type")}</TableHead>
                    <TableHead scope="col">
                      {sortLink("joined", t("joined"))}
                    </TableHead>
                    <TableHead scope="col">{t("today")}</TableHead>
                    <TableHead scope="col">
                      {sortLink("absences", t("absences"))}
                    </TableHead>
                    <TableHead scope="col">{t("record")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.rows.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell>
                        <Person id={r.id} name={r.name} detail={r.phone} />
                      </TableCell>
                      <TableCell>
                        <span className="grid">
                          <span>{r.designation}</span>
                          <span className="text-muted-foreground text-xs">
                            {r.department}
                          </span>
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="grid gap-1">
                          <span>{t(`types.${r.employmentType}`)}</span>
                          {r.contractEndsOn && r.status === "active" ? (
                            <Badge
                              variant={
                                r.contractDaysLeft !== null &&
                                r.contractDaysLeft <= CONTRACT_SOON_DAYS
                                  ? "destructive"
                                  : "outline"
                              }
                            >
                              {t("contractEnds", {
                                date: date(r.contractEndsOn),
                              })}
                            </Badge>
                          ) : null}
                        </span>
                      </TableCell>
                      <TableCell className="tabular-nums">
                        {date(r.joinedOn)}
                      </TableCell>
                      <TableCell>
                        {r.today ? (
                          <StatusBadge status={r.today} />
                        ) : r.endedOn ? (
                          <span className="text-muted-foreground text-xs">
                            {t("left", { date: date(r.endedOn) })}
                          </span>
                        ) : null}
                      </TableCell>
                      <TableCell className="tabular-nums">
                        {r.status === "active"
                          ? t("absencesValue", {
                              absent: r.absences,
                              late: r.lates,
                            })
                          : null}
                      </TableCell>
                      <TableCell>
                        {r.missing.length > 0 ? (
                          <span className="flex flex-wrap gap-1">
                            {r.missing.map((m) => (
                              <Badge key={m} variant="outline">
                                {t(`missing.${m}`)}
                              </Badge>
                            ))}
                          </span>
                        ) : (
                          <span className="text-muted-foreground text-xs">
                            {t("complete")}
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <nav
                aria-label={t("pages")}
                className="flex flex-wrap items-center justify-between gap-2 text-sm"
              >
                <p className="text-muted-foreground">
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
                      data.page <= 1 ? undefined : (
                        <Link href={pageHref(data.page - 1)} />
                      )
                    }
                  >
                    {t("previous")}
                  </Button>
                  <span className="tabular-nums">
                    {t("pageOf", { page: data.page, pages: data.pageCount })}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={data.page >= data.pageCount}
                    render={
                      data.page >= data.pageCount ? undefined : (
                        <Link href={pageHref(data.page + 1)} />
                      )
                    }
                  >
                    {t("next")}
                  </Button>
                </div>
              </nav>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
