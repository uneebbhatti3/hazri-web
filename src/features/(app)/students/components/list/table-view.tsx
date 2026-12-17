"use client";

import { Copy, Download, SearchX, UserX } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";

import { CardEmpty } from "@/components/(app)/card-empty";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Link, useRouter } from "@/i18n/navigation";
import type { Filters, StudentRow } from "@/lib/mock/students-shared";
import { PAGE_SIZES } from "@/lib/mock/students-shared";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

import { downloadStudentsCsv } from "../../lib/csv";
import { studentsHref } from "../../lib/params";
import { useStudentsActions } from "../actions-provider";
import { AddStudentButton } from "../header-actions";

import { COLUMNS, StudentRowItem, type Show } from "./row";

/** The table of students for one page, with row selection and the page controls. */
export function TableView({
  rows,
  total,
  page,
  pages,
  schoolTotal,
  filters,
  show,
}: {
  rows: StudentRow[];
  total: number;
  page: number;
  pages: number;
  schoolTotal: number;
  filters: Filters;
  show: Show;
}) {
  const t = useTranslations("Students.list");
  const format = useFormatter();
  const router = useRouter();
  const params = useSearchParams();
  const { announce } = useStudentsActions();
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());

  const onSelect = useCallback((id: string, checked: boolean) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);
  const chosen = rows.filter((r) => selected.has(r.id));
  const allOnPage = rows.length > 0 && rows.every((r) => selected.has(r.id));
  const link = (p: number) =>
    studentsHref({ ...Object.fromEntries(params.entries()), page: p }) +
    "#list";
  const from = (page - 1) * filters.pageSize + 1;
  const to = Math.min(page * filters.pageSize, total);
  const sizes = PAGE_SIZES.map((n) => ({ value: String(n), label: String(n) }));

  return (
    <Card id="list">
      <CardHeader className="gap-1">
        <CardTitle>{t("title")}</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3">
        {schoolTotal === 0 && filters.status !== "withdrawn" ? (
          <CardEmpty
            title={t("title")}
            heading={t("emptyTitle")}
            description={t("emptyDescription")}
            icon={UserX}
          >
            <AddStudentButton />
          </CardEmpty>
        ) : total === 0 ? (
          <CardEmpty
            title={t("title")}
            heading={
              filters.status === "withdrawn"
                ? t("noWithdrawnTitle")
                : t("noResultsTitle")
            }
            description={
              filters.status === "withdrawn"
                ? t("noWithdrawnDescription")
                : t("noResultsDescription")
            }
            icon={SearchX}
          >
            <Button variant="outline" render={<Link href="/students#list" />}>
              {t("clearFilters")}
            </Button>
          </CardEmpty>
        ) : (
          <>
            {chosen.length > 0 ? (
              <div
                role="status"
                className="bg-primary-soft flex flex-wrap items-center gap-2 rounded-lg px-3 py-2 text-sm"
              >
                <span className="font-medium">
                  {t("selected", { count: chosen.length })}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    downloadStudentsCsv("students-selected", chosen, {
                      contact: show.contact,
                      fees: show.fees,
                    })
                  }
                >
                  <Download aria-hidden="true" />
                  {t("exportSelected")}
                </Button>
                {show.contact ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      await navigator.clipboard.writeText(
                        chosen
                          .map((r) => r.guardianPhone)
                          .filter(Boolean)
                          .join("\n"),
                      );
                      announce(t("copied"));
                    }}
                  >
                    <Copy aria-hidden="true" />
                    {t("copyPhones")}
                  </Button>
                ) : null}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelected(new Set())}
                >
                  {t("clearSelection")}
                </Button>
              </div>
            ) : null}
            <div
              className={cn(
                "text-muted-foreground hidden items-center gap-3 px-4 text-xs font-medium md:grid",
                COLUMNS,
              )}
              aria-hidden="true"
            >
              <Checkbox
                checked={allOnPage}
                onCheckedChange={(v) =>
                  setSelected(
                    v === true
                      ? new Set([...selected, ...rows.map((r) => r.id)])
                      : new Set(),
                  )
                }
                aria-label={t("selectPage")}
              />
              <span>{t("columns.student")}</span>
              <span>{t("columns.class")}</span>
              <span>{t("columns.guardian")}</span>
              <span>{show.attendance ? t("columns.attendance") : ""}</span>
              <span>{show.fees ? t("columns.fees") : ""}</span>
              <span>{t("columns.status")}</span>
              <span />
            </div>
            <ul className="overflow-hidden rounded-lg border">
              {rows.map((r) => (
                <StudentRowItem
                  key={r.id}
                  row={r}
                  selected={selected.has(r.id)}
                  onSelect={onSelect}
                  show={show}
                />
              ))}
            </ul>
            <nav
              aria-label={t("pagination")}
              className="flex flex-wrap items-center justify-between gap-3 text-sm"
            >
              <p className="text-muted-foreground tabular-nums">
                {t("range", {
                  from: format.number(from),
                  to: format.number(to),
                  total: format.number(total),
                })}
              </p>
              <div className="flex items-center gap-2">
                <Select
                  items={sizes}
                  value={String(filters.pageSize)}
                  onValueChange={(v) =>
                    v &&
                    router.replace(
                      studentsHref({
                        ...Object.fromEntries(params.entries()),
                        pageSize: v,
                        page: 1,
                      }) + "#list",
                      { scroll: false },
                    )
                  }
                >
                  <SelectTrigger size="sm" aria-label={t("pageSize")}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {sizes.map((s) => (
                      <SelectItem key={s.value} value={s.value}>
                        {t("perPage", { count: s.label })}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  render={
                    page <= 1 ? undefined : (
                      <Link href={link(page - 1)} scroll={false} />
                    )
                  }
                >
                  {t("previous")}
                </Button>
                <span className="tabular-nums">
                  {t("pageOf", {
                    page: format.number(page),
                    pages: format.number(pages),
                  })}
                </span>
                {/* The next page is fetched ahead of the click. */}
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= pages}
                  render={
                    page >= pages ? undefined : (
                      <Link href={link(page + 1)} scroll={false} prefetch />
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
  );
}
