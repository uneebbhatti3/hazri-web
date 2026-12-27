"use client";

import { useFormatter, useLocale, useTranslations } from "next-intl";
import { memo, useCallback, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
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
  LOW_READ_RATE,
  pick,
  refLabel,
  type Filters,
  type Paged,
  type Row,
} from "@/lib/mock/notices-shared";

import { useNoticeActions } from "../actions-provider";
import { audienceText } from "../../lib/audience";
import { downloadCsv } from "../../lib/csv";
import { listQuery, noticesHref } from "../../lib/params";
import { NoticeMenu } from "../notice-menu";
import { CategoryChip, Marks, StatusChip } from "../status-chip";

type Fmt = {
  date: (iso: string | null) => string;
  pct: (n: number) => string;
  num: (n: number) => string;
};

/** Read rate as a number and a bar. The number is the meaning; the bar only helps the eye. */
function ReadRate({ rate, fmt }: { rate: number | null; fmt: Fmt }) {
  const t = useTranslations("Notices.table");
  if (rate === null) return <span className="text-muted-foreground">—</span>;
  return (
    <span className="grid w-28 gap-1">
      <span className="tabular-nums">
        {fmt.pct(rate)}
        {rate < LOW_READ_RATE ? (
          <span className="text-warning ms-1 text-xs">{t("low")}</span>
        ) : null}
      </span>
      <Progress value={Math.round(rate * 100)} aria-label={t("readRate")} />
    </span>
  );
}

const Title = memo(function Title({ row }: { row: Row }) {
  const t = useTranslations("Notices.table");
  const locale = useLocale();
  const a = useNoticeActions();
  const title = pick(row.title, locale).text;
  return (
    <span className="grid gap-0.5">
      <Link
        href={noticesHref({ notice: row.id })}
        onPointerEnter={() => a.preload("detail")}
        onFocus={() => a.preload("detail")}
        scroll={false}
        className="focus-visible:ring-ring rounded-sm font-medium hover:underline focus-visible:ring-2 focus-visible:outline-none"
      >
        {title}
      </Link>
      {row.edited ? (
        <span className="text-muted-foreground text-xs">{t("edited")}</span>
      ) : null}
    </span>
  );
});

type RowProps = {
  row: Row;
  selected: boolean;
  onSelect: (id: string, on: boolean) => void;
  fmt: Fmt;
  audience: string;
  category?: never;
};

const TableRowItem = memo(function TableRowItem({
  row,
  selected,
  onSelect,
  fmt,
  audience,
}: RowProps) {
  const t = useTranslations("Notices.table");
  const locale = useLocale();
  const title = pick(row.title, locale).text;
  return (
    <TableRow data-state={selected ? "selected" : undefined}>
      <TableCell>
        <Checkbox
          aria-label={t("selectRow", { title })}
          checked={selected}
          onCheckedChange={(on) => onSelect(row.id, on === true)}
        />
      </TableCell>
      <TableCell className="tabular-nums">{refLabel(row.ref)}</TableCell>
      <TableCell className="max-w-72 whitespace-normal">
        <Title row={row} />
      </TableCell>
      <TableCell>
        <CategoryChip category={row.category} />
      </TableCell>
      <TableCell className="max-w-56 text-sm whitespace-normal">
        {audience}
      </TableCell>
      <TableCell>
        <Marks pinned={row.pinned} important={row.priority === "important"} />
      </TableCell>
      <TableCell>
        <StatusChip status={row.status} />
      </TableCell>
      <TableCell className="whitespace-nowrap">
        {fmt.date(row.publishAt)}
      </TableCell>
      <TableCell className="tabular-nums">{fmt.num(row.reach)}</TableCell>
      <TableCell>
        <ReadRate rate={row.readRate} fmt={fmt} />
      </TableCell>
      <TableCell>{row.createdBy}</TableCell>
      <TableCell>
        <NoticeMenu
          id={row.id}
          title={title}
          status={row.status}
          hasRef={row.ref !== null}
        />
      </TableCell>
    </TableRow>
  );
});

function RowCard({ row, selected, onSelect, fmt, audience }: RowProps) {
  const t = useTranslations("Notices.table");
  const locale = useLocale();
  const title = pick(row.title, locale).text;
  return (
    <li>
      <Card size="sm" className={selected ? "ring-primary ring-2" : undefined}>
        <CardContent className="grid gap-2">
          <div className="flex items-start gap-3">
            <Checkbox
              aria-label={t("selectRow", { title })}
              checked={selected}
              onCheckedChange={(on) => onSelect(row.id, on === true)}
              className="mt-1"
            />
            <div className="grid min-w-0 flex-1 gap-1">
              <Title row={row} />
              <span className="text-muted-foreground text-xs tabular-nums">
                {refLabel(row.ref)} · {fmt.date(row.publishAt)}
              </span>
            </div>
            <NoticeMenu
              id={row.id}
              title={title}
              status={row.status}
              hasRef={row.ref !== null}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusChip status={row.status} />
            <CategoryChip category={row.category} />
            <Marks
              pinned={row.pinned}
              important={row.priority === "important"}
            />
          </div>
          <p className="text-sm">{audience}</p>
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="tabular-nums">
              {t("reachLine", { count: fmt.num(row.reach) })}
            </span>
            <ReadRate rate={row.readRate} fmt={fmt} />
          </div>
        </CardContent>
      </Card>
    </li>
  );
}

export function NoticesTable({
  data,
  filters,
}: {
  data: Paged<Row>;
  filters: Filters;
}) {
  const t = useTranslations("Notices.table");
  const tt = useTranslations("Notices");
  const f = useFormatter();
  const a = useNoticeActions();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const onSelect = useCallback((id: string, on: boolean) => {
    setSelected((s) => {
      const next = new Set(s);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  const fmt: Fmt = {
    date: (iso) =>
      iso
        ? f.dateTime(new Date(iso), {
            day: "numeric",
            month: "short",
            year: "numeric",
            timeZone: "Asia/Karachi",
          })
        : "—",
    pct: (n) => f.number(n, { style: "percent", maximumFractionDigits: 0 }),
    num: (n) => f.number(n),
  };
  const audienceOf = (r: Row) =>
    audienceText(r.audience, (k, v) => tt(k as never, v as never));
  const pages = Math.max(1, Math.ceil(data.total / data.pageSize));
  const pageHref = (page: number) =>
    noticesHref({ ...listQuery(filters), page }) + "#list";
  const sortHref = (sort: Filters["sort"]) =>
    noticesHref({
      ...listQuery(filters),
      sort,
      dir: filters.sort === sort && filters.dir === "asc" ? "desc" : "asc",
    }) + "#list";
  const sortLink = (by: Filters["sort"], label: string) => (
    <Link
      href={sortHref(by)}
      scroll={false}
      aria-sort={
        filters.sort === by
          ? filters.dir === "asc"
            ? "ascending"
            : "descending"
          : undefined
      }
      className="focus-visible:ring-ring rounded-sm focus-visible:ring-2 focus-visible:outline-none"
    >
      {label}
      {filters.sort === by ? (filters.dir === "asc" ? " ↑" : " ↓") : ""}
    </Link>
  );
  const allOnPage =
    data.rows.length > 0 && data.rows.every((r) => selected.has(r.id));
  const chosen = data.rows.filter((r) => selected.has(r.id));
  const from = (data.page - 1) * data.pageSize + 1;
  const to = Math.min(data.page * data.pageSize, data.total);

  return (
    <div className="grid gap-3">
      {selected.size > 0 ? (
        <div
          role="region"
          aria-label={t("bulk")}
          className="bg-muted flex flex-wrap items-center gap-2 rounded-lg px-3 py-2"
        >
          <span className="me-auto text-sm font-medium">
            {t("selected", { count: selected.size })}
          </span>
          {a.permissions.publish ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const ids = chosen
                  .filter(
                    (r) => r.status === "published" || r.status === "expired",
                  )
                  .map((r) => r.id);
                if (ids.length) a.confirm({ type: "bulkUnpublish", ids });
                setSelected(new Set());
              }}
            >
              {t("bulkUnpublish")}
            </Button>
          ) : null}
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              downloadCsv("selected-notices.csv", [
                [
                  t("ref"),
                  t("titleCol"),
                  t("status"),
                  t("reach"),
                  t("readRate"),
                ],
                ...chosen.map((r) => [
                  refLabel(r.ref),
                  r.title.en || r.title.ur,
                  tt(`statuses.${r.status}`),
                  r.reach,
                  r.readRate === null ? "" : Math.round(r.readRate * 100),
                ]),
              ]);
            }}
          >
            {t("bulkExport")}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSelected(new Set())}
          >
            {t("clear")}
          </Button>
        </div>
      ) : null}
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead scope="col" className="w-8">
                <Checkbox
                  aria-label={t("selectAll")}
                  checked={allOnPage}
                  onCheckedChange={(on) =>
                    setSelected(
                      on === true
                        ? new Set(data.rows.map((r) => r.id))
                        : new Set(),
                    )
                  }
                />
              </TableHead>
              <TableHead scope="col">{sortLink("ref", t("ref"))}</TableHead>
              <TableHead scope="col">
                {sortLink("title", t("titleCol"))}
              </TableHead>
              <TableHead scope="col">{t("category")}</TableHead>
              <TableHead scope="col">{t("audience")}</TableHead>
              <TableHead scope="col">{t("marks")}</TableHead>
              <TableHead scope="col">{t("status")}</TableHead>
              <TableHead scope="col">{sortLink("date", t("date"))}</TableHead>
              <TableHead scope="col">{sortLink("reach", t("reach"))}</TableHead>
              <TableHead scope="col">
                {sortLink("read", t("readRate"))}
              </TableHead>
              <TableHead scope="col">{t("creator")}</TableHead>
              <TableHead scope="col">
                <span className="sr-only">{t("actions")}</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.rows.map((r) => (
              <TableRowItem
                key={r.id}
                row={r}
                selected={selected.has(r.id)}
                onSelect={onSelect}
                fmt={fmt}
                audience={audienceOf(r)}
              />
            ))}
          </TableBody>
        </Table>
      </div>
      <ul className="grid gap-2 md:hidden">
        {data.rows.map((r) => (
          <RowCard
            key={r.id}
            row={r}
            selected={selected.has(r.id)}
            onSelect={onSelect}
            fmt={fmt}
            audience={audienceOf(r)}
          />
        ))}
      </ul>
      <nav
        aria-label={t("pagination")}
        className="flex flex-wrap items-center justify-between gap-3"
      >
        <p className="text-muted-foreground text-sm tabular-nums">
          {t("showing", {
            from: f.number(from),
            to: f.number(to),
            total: f.number(data.total),
          })}
        </p>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={data.page <= 1}
            nativeButton={false}
            render={<Link href={pageHref(data.page - 1)} scroll={false} />}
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
            render={<Link href={pageHref(data.page + 1)} scroll={false} />}
          >
            {t("next")}
          </Button>
        </div>
      </nav>
    </div>
  );
}
