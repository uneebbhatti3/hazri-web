"use client";

import { MoreHorizontal, Printer, SearchX } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Link } from "@/i18n/navigation";
import {
  BUCKETS,
  CHALLAN_SORTS,
  CHALLAN_STATUSES,
  type ChallanFilters,
  type ChallanRow,
  type Page,
} from "@/lib/mock/fees-shared";

import { challansHref } from "../lib/params";

import { useFeesActions } from "./fees-actions";
import {
  Pagination,
  Picker,
  SearchBox,
  SortHead,
  StatusBadge,
  useDates,
  useGo,
  useMoney,
} from "./shared";

type Props = {
  page: Page<ChallanRow>;
  filters: ChallanFilters;
  months: string[];
  sections: { id: string; name: string; grade: number }[];
  /** A parent sees their own children only, so section and aging filters make no sense. */
  scoped: boolean;
};

/** Challans as a table from md up and as cards below. Filters, sort and paging live in the URL. */
export function ChallansView({
  page,
  filters,
  months,
  sections,
  scoped,
}: Props) {
  const t = useTranslations("Challans");
  const format = useFormatter();
  const dates = useDates();
  const money = useMoney();
  const params = useSearchParams();
  const go = useGo(challansHref);
  const { can, open, print, printing } = useFeesActions();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [prevKey, setPrevKey] = useState(params.toString());

  // A new filter, sort or page starts a new selection.
  if (prevKey !== params.toString()) {
    setPrevKey(params.toString());
    if (selected.size > 0) setSelected(new Set());
  }

  const linkTo = (patch: Record<string, string | null>) =>
    challansHref({ ...Object.fromEntries(params.entries()), ...patch });
  const grades = [...new Set(sections.map((s) => s.grade))];
  const active =
    filters.section ||
    filters.grade ||
    filters.status !== "all" ||
    filters.bucket !== "all" ||
    filters.student ||
    filters.q;
  const pageIds = page.rows.map((r) => r.id);
  const allOnPage =
    pageIds.length > 0 && pageIds.every((id) => selected.has(id));
  const toggle = (id: string, on: boolean) => {
    const next = new Set(selected);
    if (on) next.add(id);
    else next.delete(id);
    setSelected(next);
  };

  const sort = (id: string, dir: "asc" | "desc") => go({ sort: id, dir });

  const toolbar = (
    <div className="flex flex-wrap items-center gap-2">
      <SearchBox
        value={filters.q}
        label={t("toolbar.search")}
        onSearch={(q) => go({ q })}
      />
      <Picker
        label={t("toolbar.month")}
        value={filters.month}
        onChange={(v) => go({ month: v })}
        items={[
          { value: "all", label: t("toolbar.allMonths") },
          ...months.map((m) => ({ value: m, label: dates.month(m) })),
        ]}
      />
      {!scoped ? (
        <>
          <Picker
            label={t("toolbar.class")}
            value={filters.grade || "all"}
            onChange={(v) =>
              go({ class: v === "all" ? null : v, section: null })
            }
            items={[
              { value: "all", label: t("toolbar.allClasses") },
              ...grades.map((g) => ({
                value: String(g),
                label: t("toolbar.classN", { grade: format.number(g) }),
              })),
            ]}
          />
          <Picker
            label={t("toolbar.section")}
            value={filters.section || "all"}
            onChange={(v) => go({ section: v === "all" ? null : v })}
            items={[
              { value: "all", label: t("toolbar.allSections") },
              ...sections
                .filter(
                  (s) => !filters.grade || String(s.grade) === filters.grade,
                )
                .map((s) => ({ value: s.id, label: s.name })),
            ]}
          />
        </>
      ) : null}
      <Picker
        label={t("toolbar.status")}
        value={filters.status}
        onChange={(v) => go({ status: v })}
        items={[
          { value: "all", label: t("toolbar.allStatuses") },
          ...CHALLAN_STATUSES.map((s) => ({
            value: s,
            label: t(`status.${s}`),
          })),
        ]}
      />
      {!scoped ? (
        <Picker
          label={t("toolbar.bucket")}
          value={filters.bucket}
          onChange={(v) => go({ bucket: v })}
          items={[
            { value: "all", label: t("toolbar.allBuckets") },
            ...BUCKETS.map((b) => ({ value: b, label: t(`aging.${b}`) })),
          ]}
        />
      ) : null}
      {active ? (
        <Button
          variant="ghost"
          size="sm"
          nativeButton={false}
          render={<Link href={challansHref({ month: filters.month })} />}
        >
          {t("toolbar.clear")}
        </Button>
      ) : null}
    </div>
  );

  if (page.total === 0)
    return (
      <div className="grid gap-4">
        {toolbar}
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchX aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>{t("empty.noMatchTitle")}</EmptyTitle>
            <EmptyDescription>{t("empty.noMatchBody")}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>
    );

  const actions = (r: ChallanRow) => (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("row.actions", { number: r.number })}
          />
        }
      >
        <MoreHorizontal aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem render={<Link href={linkTo({ challan: r.id })} />}>
          {t("row.view")}
        </DropdownMenuItem>
        {can("fees.collect") && r.balanceRupees > 0 ? (
          <DropdownMenuItem
            onClick={() =>
              open({
                type: "collect",
                challanId: r.id,
              })
            }
          >
            {t("row.collect")}
          </DropdownMenuItem>
        ) : null}
        {can("fees.adjust") ? (
          <DropdownMenuItem onClick={() => open({ type: "adjust", row: r })}>
            {t("row.adjust")}
          </DropdownMenuItem>
        ) : null}
        {can("fees.cancel_challan") && r.paidRupees === 0 ? (
          <DropdownMenuItem onClick={() => open({ type: "cancel", row: r })}>
            {t("row.cancel")}
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuItem
          onClick={() => print({ kind: "challans", ids: [r.id] })}
        >
          {t("row.print")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const count = selected.size;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
      {toolbar}
      {count > 0 ? (
        <div
          role="status"
          className="bg-muted flex flex-wrap items-center gap-3 rounded-lg px-3 py-2 text-sm"
        >
          <span>{t("bulk.selected", { count: format.number(count) })}</span>
          {count < page.total ? (
            <Button
              variant="link"
              size="sm"
              onClick={() => setSelected(new Set(page.ids))}
            >
              {t("bulk.selectAll", { count: format.number(page.total) })}
            </Button>
          ) : null}
          <Button
            size="sm"
            disabled={printing}
            onClick={() => print({ kind: "challans", ids: [...selected] })}
          >
            <Printer aria-hidden="true" />
            {t("bulk.print")}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSelected(new Set())}
          >
            {t("bulk.clear")}
          </Button>
        </div>
      ) : null}

      <div className="hidden min-w-0 md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10" />
              <SortHead
                id="student"
                label={t("col.student")}
                sort={filters.sort}
                dir={filters.dir}
                onSort={sort}
              />
              <SortHead
                id="section"
                label={t("col.section")}
                sort={filters.sort}
                dir={filters.dir}
                onSort={sort}
              />
              <SortHead
                id="due"
                label={t("col.due")}
                sort={filters.sort}
                dir={filters.dir}
                onSort={sort}
              />
              <SortHead
                id="amount"
                label={t("col.amount")}
                sort={filters.sort}
                dir={filters.dir}
                onSort={sort}
                className="text-end"
              />
              <SortHead
                id="balance"
                label={t("col.balance")}
                sort={filters.sort}
                dir={filters.dir}
                onSort={sort}
                className="text-end"
              />
              <SortHead
                id="status"
                label={t("col.status")}
                sort={filters.sort}
                dir={filters.dir}
                onSort={sort}
              />
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {page.rows.map((r) => (
              <TableRow
                key={r.id}
                data-state={selected.has(r.id) ? "selected" : undefined}
              >
                <TableCell>
                  <Checkbox
                    aria-label={t("row.select", { student: r.student })}
                    checked={selected.has(r.id)}
                    onCheckedChange={(on) => toggle(r.id, Boolean(on))}
                  />
                </TableCell>
                <TableCell>
                  <Link
                    href={linkTo({ challan: r.id })}
                    className="font-medium hover:underline"
                  >
                    {r.student}
                  </Link>
                  <p className="text-muted-foreground text-xs tabular-nums">
                    {r.number}
                  </p>
                </TableCell>
                <TableCell>
                  {r.section} · {r.roll}
                </TableCell>
                <TableCell>{dates.day(r.dueOn)}</TableCell>
                <TableCell className="text-end tabular-nums">
                  {money(r.amountRupees)}
                </TableCell>
                <TableCell className="text-end tabular-nums">
                  {money(r.balanceRupees)}
                </TableCell>
                <TableCell>
                  <StatusBadge status={r.status} />
                  {r.overdueDays > 0 ? (
                    <span className="text-muted-foreground ms-2 text-xs">
                      {t("row.daysLate", {
                        count: format.number(r.overdueDays),
                      })}
                    </span>
                  ) : null}
                </TableCell>
                <TableCell>{actions(r)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul className="grid min-w-0 gap-2 md:hidden" aria-label={t("title")}>
        <li className="flex items-center gap-3 px-1">
          <Checkbox
            id="select-page"
            aria-label={t("row.selectPage")}
            checked={allOnPage}
            onCheckedChange={(on) =>
              setSelected(on ? new Set(pageIds) : new Set())
            }
          />
          <Picker
            label={t("toolbar.sort")}
            value={filters.sort}
            onChange={(v) => go({ sort: v })}
            items={CHALLAN_SORTS.map((s) => ({
              value: s,
              label: t(`col.${s}`),
            }))}
          />
        </li>
        {page.rows.map((r) => (
          <li key={r.id}>
            <Card size="sm">
              <CardContent className="grid gap-2">
                <div className="flex items-start gap-3">
                  <Checkbox
                    aria-label={t("row.select", { student: r.student })}
                    checked={selected.has(r.id)}
                    onCheckedChange={(on) => toggle(r.id, Boolean(on))}
                  />
                  <div className="min-w-0 flex-1">
                    <Link
                      href={linkTo({ challan: r.id })}
                      className="font-medium hover:underline"
                    >
                      {r.student}
                    </Link>
                    <p className="text-muted-foreground text-xs">
                      {r.section} · {r.roll} · {r.number}
                    </p>
                  </div>
                  {actions(r)}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <StatusBadge status={r.status} />
                  <span className="tabular-nums">
                    {money(r.balanceRupees)} / {money(r.amountRupees)}
                  </span>
                  <span className="text-muted-foreground">
                    {dates.day(r.dueOn)}
                  </span>
                </div>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>

      <Pagination
        page={page.page}
        pages={page.pages}
        total={page.total}
        pageSize={filters.pageSize}
        onPage={(p) => go({ page: String(p) })}
        onSize={(n) => go({ pageSize: String(n) })}
      />
    </div>
  );
}
