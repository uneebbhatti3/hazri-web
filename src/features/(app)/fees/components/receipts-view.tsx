"use client";

import { MoreHorizontal, Printer, SearchX } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useId, useState } from "react";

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
import { Input } from "@/components/ui/input";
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
  METHODS,
  RANGES,
  RECEIPT_SORTS,
  type Page,
  type ReceiptFilters,
  type ReceiptRow,
} from "@/lib/mock/fees-shared";

import { receiptsHref } from "../lib/params";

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
  page: Page<ReceiptRow> & { totalRupees: number };
  filters: ReceiptFilters;
  /** Who can be filtered on; empty for a role that may not see staff figures. */
  staff: { id: string; name: string }[];
  canVoid: boolean;
  canPrint: boolean;
};

/** Receipts as a table from md up and as cards below. Filters, sort and paging live in the URL. */
export function ReceiptsView({
  page,
  filters,
  staff,
  canVoid,
  canPrint,
}: Props) {
  const t = useTranslations("Receipts");
  const tm = useTranslations("Challans.methods");
  const format = useFormatter();
  const dates = useDates();
  const money = useMoney();
  const params = useSearchParams();
  const go = useGo(receiptsHref);
  const { open, print, printing } = useFeesActions();
  const fromId = useId();
  const toId = useId();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [prevKey, setPrevKey] = useState(params.toString());

  // A new filter, sort or page starts a new selection.
  if (prevKey !== params.toString()) {
    setPrevKey(params.toString());
    if (selected.size > 0) setSelected(new Set());
  }

  const linkTo = (patch: Record<string, string | null>) =>
    receiptsHref({ ...Object.fromEntries(params.entries()), ...patch });
  const active =
    filters.method !== "all" ||
    filters.status !== "all" ||
    filters.by ||
    filters.student ||
    filters.q;
  const pageIds = page.rows.map((r) => r.number);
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
        label={t("toolbar.range")}
        value={filters.range}
        onChange={(v) => go({ range: v })}
        items={RANGES.map((r) => ({ value: r, label: t(`range.${r}`) }))}
      />
      {filters.range === "custom" ? (
        <>
          <Input
            id={fromId}
            type="date"
            aria-label={t("toolbar.from")}
            value={filters.from}
            className="w-auto"
            onChange={(e) => go({ from: e.target.value || null })}
          />
          <Input
            id={toId}
            type="date"
            aria-label={t("toolbar.to")}
            value={filters.to}
            className="w-auto"
            onChange={(e) => go({ to: e.target.value || null })}
          />
        </>
      ) : null}
      <Picker
        label={t("toolbar.method")}
        value={filters.method}
        onChange={(v) => go({ method: v })}
        items={[
          { value: "all", label: t("toolbar.allMethods") },
          ...METHODS.map((m) => ({ value: m, label: tm(m) })),
        ]}
      />
      {staff.length > 0 ? (
        <Picker
          label={t("toolbar.by")}
          value={filters.by || "all"}
          onChange={(v) => go({ by: v === "all" ? null : v })}
          items={[
            { value: "all", label: t("toolbar.allStaff") },
            ...staff.map((s) => ({ value: s.id, label: s.name })),
          ]}
        />
      ) : null}
      <Picker
        label={t("toolbar.status")}
        value={filters.status}
        onChange={(v) => go({ status: v })}
        items={[
          { value: "all", label: t("toolbar.allStatuses") },
          { value: "valid", label: t("status.valid") },
          { value: "voided", label: t("status.voided") },
        ]}
      />
      {active ? (
        <Button
          variant="ghost"
          size="sm"
          nativeButton={false}
          render={<Link href={receiptsHref({ range: filters.range })} />}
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

  const actions = (r: ReceiptRow) => (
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
        <DropdownMenuItem
          render={<Link href={linkTo({ receipt: r.number })} />}
        >
          {t("row.view")}
        </DropdownMenuItem>
        {canPrint ? (
          <DropdownMenuItem
            onClick={() => print({ kind: "receipts", ids: [r.number] })}
          >
            {t("row.print")}
          </DropdownMenuItem>
        ) : null}
        {canVoid && r.status === "valid" ? (
          <DropdownMenuItem
            onClick={() => open({ type: "void", number: r.number })}
          >
            {t("row.void")}
          </DropdownMenuItem>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const who = (r: ReceiptRow) =>
    r.more > 0
      ? t("row.andMore", { name: r.student, count: format.number(r.more) })
      : r.student;
  const count = selected.size;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
      {toolbar}
      <p className="text-sm" aria-live="polite">
        {t("total", {
          count: format.number(page.total),
          amount: money(page.totalRupees),
        })}
      </p>
      {count > 0 && canPrint ? (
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
            onClick={() => print({ kind: "receipts", ids: [...selected] })}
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
                id="number"
                label={t("col.number")}
                sort={filters.sort}
                dir={filters.dir}
                onSort={sort}
              />
              <SortHead
                id="paidAt"
                label={t("col.when")}
                sort={filters.sort}
                dir={filters.dir}
                onSort={sort}
              />
              <SortHead
                id="student"
                label={t("col.student")}
                sort={filters.sort}
                dir={filters.dir}
                onSort={sort}
              />
              <SortHead
                id="method"
                label={t("col.method")}
                sort={filters.sort}
                dir={filters.dir}
                onSort={sort}
              />
              <TableHead>{t("col.by")}</TableHead>
              <SortHead
                id="amount"
                label={t("col.amount")}
                sort={filters.sort}
                dir={filters.dir}
                onSort={sort}
                className="text-end"
              />
              <TableHead>{t("col.status")}</TableHead>
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {page.rows.map((r) => (
              <TableRow
                key={r.number}
                data-state={selected.has(r.number) ? "selected" : undefined}
              >
                <TableCell>
                  {canPrint ? (
                    <Checkbox
                      aria-label={t("row.select", { number: r.number })}
                      checked={selected.has(r.number)}
                      onCheckedChange={(on) => toggle(r.number, Boolean(on))}
                    />
                  ) : null}
                </TableCell>
                <TableCell>
                  <Link
                    href={linkTo({ receipt: r.number })}
                    className="font-medium tabular-nums hover:underline"
                  >
                    {r.number}
                  </Link>
                </TableCell>
                <TableCell>{dates.dayTime(r.paidAt)}</TableCell>
                <TableCell>
                  {who(r)}
                  <p className="text-muted-foreground text-xs">{r.section}</p>
                </TableCell>
                <TableCell>
                  {tm(r.method)}
                  {r.reference ? (
                    <p className="text-muted-foreground text-xs tabular-nums">
                      {r.reference}
                    </p>
                  ) : null}
                </TableCell>
                <TableCell>{r.by}</TableCell>
                <TableCell className="text-end tabular-nums">
                  {money(r.amountRupees)}
                </TableCell>
                <TableCell>
                  <StatusBadge status={r.status} />
                </TableCell>
                <TableCell>{actions(r)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul className="grid min-w-0 gap-2 md:hidden" aria-label={t("title")}>
        <li className="flex items-center gap-3 px-1">
          {canPrint ? (
            <Checkbox
              aria-label={t("row.selectPage")}
              checked={allOnPage}
              onCheckedChange={(on) =>
                setSelected(on ? new Set(pageIds) : new Set())
              }
            />
          ) : null}
          <Picker
            label={t("toolbar.sort")}
            value={filters.sort}
            onChange={(v) => go({ sort: v })}
            items={RECEIPT_SORTS.map((s) => ({
              value: s,
              label: t(`col.${s === "paidAt" ? "when" : s}`),
            }))}
          />
        </li>
        {page.rows.map((r) => (
          <li key={r.number}>
            <Card size="sm">
              <CardContent className="grid gap-2">
                <div className="flex items-start gap-3">
                  {canPrint ? (
                    <Checkbox
                      aria-label={t("row.select", { number: r.number })}
                      checked={selected.has(r.number)}
                      onCheckedChange={(on) => toggle(r.number, Boolean(on))}
                    />
                  ) : null}
                  <div className="min-w-0 flex-1">
                    <Link
                      href={linkTo({ receipt: r.number })}
                      className="font-medium tabular-nums hover:underline"
                    >
                      {r.number}
                    </Link>
                    <p className="text-muted-foreground text-xs">
                      {who(r)} · {r.section}
                    </p>
                  </div>
                  {actions(r)}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <StatusBadge status={r.status} />
                  <span className="tabular-nums">{money(r.amountRupees)}</span>
                  <span className="text-muted-foreground">
                    {tm(r.method)} · {dates.dayTime(r.paidAt)}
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
