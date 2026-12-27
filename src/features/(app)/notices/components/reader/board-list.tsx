"use client";

import { CheckCheck, Pin, Search, SearchX, Megaphone } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useEffect, useState, useTransition } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Link, useRouter } from "@/i18n/navigation";
import {
  CATEGORIES,
  pick,
  type BoardFilters,
  type BoardItem,
  type Paged,
} from "@/lib/mock/notices-shared";

import { useNoticeActions } from "../actions-provider";
import { useMarkAllRead } from "../../hooks/use-notices";
import { noticesHref } from "../../lib/params";
import { CategoryChip, Marks } from "../status-chip";

type Data = Paged<BoardItem> & { unread: number };

/** The board for people who read notices: pinned first, then newest. "New" is a word, not only a dot. */
export function BoardList({
  data,
  filters,
}: {
  data: Data;
  filters: BoardFilters;
}) {
  const t = useTranslations("Notices.board");
  const tt = useTranslations("Notices");
  const locale = useLocale();
  const f = useFormatter();
  const router = useRouter();
  const a = useNoticeActions();
  const markAll = useMarkAllRead();
  const [pending, startTransition] = useTransition();
  const [q, setQ] = useState(filters.q);
  const go = (patch: Record<string, string | number | boolean>) =>
    startTransition(() =>
      router.replace(
        noticesHref({
          q: filters.q,
          category: filters.category,
          unread: filters.unread,
          archived: filters.archived,
          ...patch,
        }),
        { scroll: false },
      ),
    );
  useEffect(() => {
    if (q === filters.q) return;
    const timer = setTimeout(() => go({ q }), 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const categories = [
    { value: "", label: t("allCategories") },
    ...CATEGORIES.map((c) => ({
      value: c,
      label: tt(`categories.${c}` as never),
    })),
  ];
  const pages = Math.max(1, Math.ceil(data.total / data.pageSize));
  const date = (iso: string) =>
    f.dateTime(new Date(iso), {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Karachi",
    });
  const nothing = data.total === 0;
  const plain = !filters.q && !filters.category && !filters.unread;

  return (
    <div className="grid gap-3" aria-busy={pending}>
      <div className="flex flex-wrap items-center gap-2">
        <InputGroup className="w-full sm:max-w-64">
          <InputGroupAddon>
            <Search aria-hidden="true" />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            aria-label={t("search")}
            placeholder={t("search")}
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </InputGroup>
        <Select
          items={categories}
          value={filters.category}
          onValueChange={(v) => go({ category: v ?? "" })}
        >
          <SelectTrigger aria-label={t("category")} className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {categories.map((c) => (
              <SelectItem key={c.value || "all"} value={c.value}>
                {c.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <label className="flex min-h-9 items-center gap-2 text-sm">
          <Checkbox
            checked={filters.unread}
            onCheckedChange={(on) => go({ unread: on === true })}
          />
          {t("unreadOnly")}
        </label>
        <label className="flex min-h-9 items-center gap-2 text-sm">
          <Checkbox
            checked={filters.archived}
            onCheckedChange={(on) => go({ archived: on === true })}
          />
          {t("archived")}
        </label>
        {data.unread > 0 && !filters.archived ? (
          <Button
            variant="outline"
            className="ms-auto"
            disabled={markAll.isPending}
            onClick={async () => {
              const r = await markAll.mutateAsync();
              if (r.ok) a.announce(t("allRead"));
            }}
          >
            <CheckCheck aria-hidden="true" />
            {t("markAll", { count: f.number(data.unread) })}
          </Button>
        ) : null}
      </div>
      {nothing ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              {plain ? (
                <Megaphone aria-hidden="true" />
              ) : (
                <SearchX aria-hidden="true" />
              )}
            </EmptyMedia>
            <EmptyTitle>
              {plain
                ? t(filters.archived ? "emptyArchivedTitle" : "emptyTitle")
                : t("noResultsTitle")}
            </EmptyTitle>
            <EmptyDescription>
              {plain
                ? t(
                    filters.archived
                      ? "emptyArchivedDescription"
                      : "emptyDescription",
                  )
                : t("noResultsDescription")}
            </EmptyDescription>
          </EmptyHeader>
          {!plain ? (
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/notices" />}
            >
              {t("clearFilters")}
            </Button>
          ) : null}
        </Empty>
      ) : (
        <ul className="grid gap-3">
          {data.rows.map((n) => {
            const title = pick(n.title, locale);
            const excerpt = pick(n.excerpt, locale).text;
            return (
              <li key={n.id}>
                <Card
                  size="sm"
                  className={n.unread ? "ring-primary/40 ring-2" : undefined}
                >
                  <CardContent className="grid gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {n.unread ? <Badge>{t("new")}</Badge> : null}
                      {n.pinned ? (
                        <Badge variant="outline">
                          <Pin aria-hidden="true" />
                          {t("pinned")}
                        </Badge>
                      ) : null}
                      <CategoryChip category={n.category} />
                      <Marks
                        pinned={false}
                        important={n.priority === "important"}
                      />
                      {n.forClasses.length > 0 ? (
                        <Badge variant="outline">
                          {t("forClasses", {
                            classes: n.forClasses.join(", "),
                          })}
                        </Badge>
                      ) : null}
                      {n.status !== "published" ? (
                        <Badge variant="outline">
                          {tt(`statuses.${n.status}`)}
                        </Badge>
                      ) : null}
                      <span className="text-muted-foreground ms-auto text-xs">
                        {date(n.publishAt)}
                      </span>
                    </div>
                    <h2 className="text-base font-semibold">
                      <Link
                        href={noticesHref({ notice: n.id })}
                        scroll={false}
                        onPointerEnter={() => a.preload("detail")}
                        onFocus={() => a.preload("detail")}
                        className="focus-visible:ring-ring rounded-sm hover:underline focus-visible:ring-2 focus-visible:outline-none"
                      >
                        {title.text}
                      </Link>
                    </h2>
                    {excerpt ? (
                      <p
                        className="text-muted-foreground text-sm"
                        lang={title.locale}
                        dir={title.locale === "ur" ? "rtl" : "ltr"}
                      >
                        {excerpt}
                      </p>
                    ) : null}
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
      {data.total > data.pageSize ? (
        <nav
          aria-label={t("pagination")}
          className="flex items-center justify-between gap-3"
        >
          <Button
            variant="outline"
            size="sm"
            disabled={data.page <= 1}
            nativeButton={false}
            render={
              <Link
                href={noticesHref({
                  ...filters,
                  page: data.page - 1,
                  pageSize: "",
                })}
                scroll={false}
              />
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
              <Link
                href={noticesHref({
                  ...filters,
                  page: data.page + 1,
                  pageSize: "",
                })}
                scroll={false}
              />
            }
          >
            {t("next")}
          </Button>
        </nav>
      ) : null}
    </div>
  );
}
