"use client";

import { ClipboardList, MoreHorizontal, SearchX } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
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
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHead,
  TableRow,
} from "@/components/ui/table";
import { Link, useRouter } from "@/i18n/navigation";
import {
  EXAM_STATUSES,
  EXAM_TYPES,
  GRADES,
  type ExamFilters,
  type ExamRow,
  type Page,
} from "@/lib/mock/exams-shared";

import { examHref, overviewHref } from "../lib/params";

import { useExamsActions } from "./exams-actions";
import {
  Pagination,
  Picker,
  SearchBox,
  SortHead,
  StatusChip,
  useClasses,
  useDates,
  useGo,
  useNumbers,
} from "./shared";

function useResult() {
  const t = useTranslations("Exams.table");
  const { rate } = useNumbers();
  return (r: ExamRow) =>
    r.result.rate === null
      ? t("noResult")
      : `${rate(r.result.rate)}${r.result.provisional ? ` · ${t("provisional")}` : ""}`;
}

function RowMenu({ row }: { row: ExamRow }) {
  const t = useTranslations("Exams.table");
  const { can, open } = useExamsActions();
  const router = useRouter();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t("actions", { name: row.name })}
          />
        }
      >
        <MoreHorizontal aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => router.push(examHref(row.id))}>
          {t("open")}
        </DropdownMenuItem>
        {can("exams.update") && row.status !== "published" ? (
          <DropdownMenuItem onClick={() => open({ type: "exam", exam: row })}>
            {t("edit")}
          </DropdownMenuItem>
        ) : null}
        {can("exams.publish") && row.status === "ready" ? (
          <DropdownMenuItem
            onClick={() => open({ type: "publish", exam: row })}
          >
            {t("publish")}
          </DropdownMenuItem>
        ) : null}
        {can("exams.unpublish") && row.status === "published" ? (
          <DropdownMenuItem
            onClick={() => open({ type: "unpublish", exam: row })}
          >
            {t("unpublish")}
          </DropdownMenuItem>
        ) : null}
        {can("exams.delete") && row.canDelete ? (
          <DropdownMenuItem
            variant="destructive"
            onClick={() => open({ type: "delete", exam: row, leave: false })}
          >
            {t("delete")}
          </DropdownMenuItem>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** The exams table with its toolbar. Filters, sort and paging all live in the URL. */
export function ExamsView({
  page,
  filters,
  teacher,
  hasAny,
}: {
  page: Page<ExamRow>;
  filters: ExamFilters;
  teacher: boolean;
  hasAny: boolean;
}) {
  const t = useTranslations("Exams.table");
  const tf = useTranslations("Exams.filters");
  const ts = useTranslations("Exams.status");
  const tt = useTranslations("Exams.types");
  const { can, open } = useExamsActions();
  const dates = useDates();
  const classes = useClasses();
  const { n } = useNumbers();
  const go = useGo(overviewHref);
  const result = useResult();
  const filtered =
    filters.status !== "all" ||
    filters.type !== "all" ||
    filters.grade !== null ||
    filters.q !== "";
  const onSort = (sort: string, dir: "asc" | "desc") => go({ sort, dir });

  const toolbar = (
    <div className="flex flex-wrap items-center gap-2">
      <SearchBox
        value={filters.q}
        label={tf("search")}
        onSearch={(q) => go({ q: q || null })}
      />
      <Picker
        label={tf("status")}
        items={[
          { value: "all", label: tf("allStatuses") },
          ...EXAM_STATUSES.map((s) => ({ value: s, label: ts(s) })),
        ]}
        value={filters.status}
        onChange={(v) => go({ status: v === "all" ? null : v })}
      />
      <Picker
        label={tf("type")}
        items={[
          { value: "all", label: tf("allTypes") },
          ...EXAM_TYPES.map((v) => ({ value: v, label: tt(v) })),
        ]}
        value={filters.type}
        onChange={(v) => go({ type: v === "all" ? null : v })}
      />
      <Picker
        label={tf("class")}
        items={[
          { value: "all", label: tf("allClasses") },
          ...GRADES.map((g) => ({
            value: String(g),
            label: tf("classOption", { grade: n(g) }),
          })),
        ]}
        value={filters.grade === null ? "all" : String(filters.grade)}
        onChange={(v) => go({ class: v === "all" ? null : v })}
      />
      {filtered ? (
        <Button
          variant="ghost"
          onClick={() => go({ status: null, type: null, class: null, q: null })}
        >
          {tf("clear")}
        </Button>
      ) : null}
    </div>
  );

  if (page.total === 0) {
    return (
      <div className="grid gap-3">
        {toolbar}
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              {filtered || hasAny ? (
                <SearchX aria-hidden="true" />
              ) : (
                <ClipboardList aria-hidden="true" />
              )}
            </EmptyMedia>
            <EmptyTitle>
              {filtered || hasAny ? t("noMatchTitle") : t("emptyTitle")}
            </EmptyTitle>
            <EmptyDescription>
              {filtered || hasAny
                ? t("noMatchDescription")
                : t("emptyDescription")}
            </EmptyDescription>
          </EmptyHeader>
          {!filtered && !hasAny && can("exams.create") ? (
            <Button onClick={() => open({ type: "exam" })}>
              {t("createFirst")}
            </Button>
          ) : null}
        </Empty>
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      {toolbar}
      {/* Wide screens: a table. */}
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <SortHead
                id="name"
                label={t("name")}
                sort={filters.sort}
                dir={filters.dir}
                onSort={onSort}
              />
              <TableHead>{t("classes")}</TableHead>
              <SortHead
                id="date"
                label={t("dates")}
                sort={filters.sort}
                dir={filters.dir}
                onSort={onSort}
              />
              <SortHead
                id="status"
                label={t("status")}
                sort={filters.sort}
                dir={filters.dir}
                onSort={onSort}
              />
              <SortHead
                id="progress"
                label={teacher ? t("mine") : t("progress")}
                sort={filters.sort}
                dir={filters.dir}
                onSort={onSort}
              />
              <SortHead
                id="result"
                label={t("result")}
                sort={filters.sort}
                dir={filters.dir}
                onSort={onSort}
              />
              <TableHead className="w-10">
                <span className="sr-only">{t("actionsHeader")}</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {page.rows.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-medium">
                  <Link
                    href={examHref(r.id)}
                    className="underline-offset-4 hover:underline"
                  >
                    {r.name}
                  </Link>
                  <p className="text-muted-foreground text-xs font-normal">
                    {tt(r.type)} · {t("term", { term: n(r.term) })}
                  </p>
                </TableCell>
                <TableCell>{classes(r.grades)}</TableCell>
                <TableCell>
                  {dates.short(r.startDate)} – {dates.short(r.endDate)}
                  {r.startsSoon && !r.scheduleComplete ? (
                    <p className="text-warning text-xs">
                      {t("scheduleIncomplete")}
                    </p>
                  ) : null}
                </TableCell>
                <TableCell>
                  <StatusChip status={r.status} />
                </TableCell>
                <TableCell>
                  <ProgressCell row={r} teacher={teacher} />
                </TableCell>
                <TableCell className="tabular-nums">{result(r)}</TableCell>
                <TableCell>
                  <RowMenu row={r} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {/* Phones: one card for each exam. */}
      <ul className="grid gap-3 md:hidden" aria-label={t("list")}>
        {page.rows.map((r) => (
          <li key={r.id} className="grid gap-2 rounded-lg border p-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <Link
                  href={examHref(r.id)}
                  className="font-medium underline-offset-4 hover:underline"
                >
                  {r.name}
                </Link>
                <p className="text-muted-foreground text-xs">
                  {tt(r.type)} · {classes(r.grades)}
                </p>
              </div>
              <RowMenu row={r} />
            </div>
            <p className="text-sm">
              {dates.short(r.startDate)} – {dates.short(r.endDate)}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <StatusChip status={r.status} />
              <span className="text-sm tabular-nums">{result(r)}</span>
            </div>
            <ProgressCell row={r} teacher={teacher} />
          </li>
        ))}
      </ul>
      <Pagination
        page={page.page}
        pages={page.pages}
        total={page.total}
        pageSize={page.pageSize}
        onPage={(p) => go({ page: String(p) })}
        onSize={(s) => go({ pageSize: String(s), page: null })}
      />
    </div>
  );
}

function ProgressCell({ row, teacher }: { row: ExamRow; teacher: boolean }) {
  const t = useTranslations("Exams.table");
  const { n } = useNumbers();
  if (teacher && row.mine !== null)
    return (
      <span className="text-sm">
        {row.mine === 0 ? t("mineDone") : t("mineLeft", { count: n(row.mine) })}
      </span>
    );
  const { done, total } = row.progress;
  return (
    <div className="grid min-w-32 gap-1">
      <Progress
        value={total === 0 ? 0 : (done / total) * 100}
        aria-label={t("progressLabel", { name: row.name })}
      />
      <span className="text-muted-foreground text-xs tabular-nums">
        {t("progressText", { done: n(done), total: n(total) })}
        {row.overdue ? ` · ${t("overdue")}` : ""}
      </span>
    </div>
  );
}
