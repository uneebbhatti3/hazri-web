"use client";

import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  FilePen,
  Search,
  Send,
} from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { TableHead } from "@/components/ui/table";
import { useRouter } from "@/i18n/navigation";
import {
  PAGE_SIZES,
  gradeRanges,
  type ExamStatus,
} from "@/lib/mock/exams-shared";

const KARACHI = "Asia/Karachi";
const at = (iso: string) =>
  new Date(iso.length === 10 ? `${iso}T12:00:00+05:00` : iso);

/** Dates, weekdays and times in the active language. Dates arrive as YYYY-MM-DD or an ISO time with its offset. */
export function useDates() {
  const format = useFormatter();
  return {
    day: (iso: string) =>
      format.dateTime(at(iso), {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: KARACHI,
      }),
    short: (iso: string) =>
      format.dateTime(at(iso), {
        day: "numeric",
        month: "short",
        timeZone: KARACHI,
      }),
    weekday: (iso: string) =>
      format.dateTime(at(iso), { weekday: "long", timeZone: KARACHI }),
    dayTime: (iso: string) =>
      format.dateTime(at(iso), {
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
        timeZone: KARACHI,
      }),
    /** "09:00" as a time of day. */
    clock: (hhmm: string) =>
      format.dateTime(new Date(`2026-01-01T${hhmm}:00+05:00`), {
        hour: "numeric",
        minute: "2-digit",
        timeZone: KARACHI,
      }),
  };
}

/** Percentages and counts in the active language. */
export function useNumbers() {
  const format = useFormatter();
  return {
    n: (v: number) => format.number(v),
    /** A share from 0 to 1. */
    rate: (v: number) =>
      format.number(v, { style: "percent", maximumFractionDigits: 1 }),
    /** A value already from 0 to 100. */
    pct: (v: number) =>
      format.number(v / 100, { style: "percent", maximumFractionDigits: 1 }),
    marks: (v: number) => format.number(v, { maximumFractionDigits: 1 }),
    signed: (v: number) =>
      format.number(v, { signDisplay: "exceptZero", maximumFractionDigits: 1 }),
  };
}

/** "Classes 1 to 5, 7" in the active language. */
export function useClasses() {
  const t = useTranslations("Exams.classes");
  const format = useFormatter();
  return (grades: readonly number[]) =>
    gradeRanges(grades)
      .map(([from, to]) =>
        from === to
          ? t("one", { grade: format.number(from) })
          : t("range", { from: format.number(from), to: format.number(to) }),
      )
      .join(t("join"));
}

const STATUS = {
  draft: { icon: FilePen, variant: "outline" },
  ready: { icon: Send, variant: "secondary" },
  published: { icon: CircleCheck, variant: "default" },
} as const;

/** Status is always text; the icon and colour only repeat it. */
export function StatusChip({ status }: { status: ExamStatus }) {
  const t = useTranslations("Exams.status");
  const { icon: Icon, variant } = STATUS[status];
  return (
    <Badge variant={variant}>
      <Icon aria-hidden="true" />
      {t(status)}
    </Badge>
  );
}

/** Changes the URL params in place: filters, sort and paging all live there. */
export function useGo(hrefOf: (next: Record<string, string | null>) => string) {
  const router = useRouter();
  const params = useSearchParams();
  return (patch: Record<string, string | null>) => {
    const next: Record<string, string | null> = {
      ...Object.fromEntries(params.entries()),
      ...patch,
    };
    // A filter or sort change goes back to the first page.
    if (!("page" in patch)) delete next.page;
    router.replace(hrefOf(next), { scroll: false });
  };
}

export function Picker({
  label,
  items,
  value,
  onChange,
  className,
}: {
  label: string;
  items: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <Select items={items} value={value} onValueChange={(v) => v && onChange(v)}>
      <SelectTrigger aria-label={label} className={className}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((i) => (
          <SelectItem key={i.value} value={i.value}>
            {i.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** Search that reaches the URL after a short pause. A change from the URL (a link, back, "Clear") replaces what is typed. */
export function SearchBox({
  value,
  label,
  onSearch,
}: {
  value: string;
  label: string;
  onSearch: (q: string) => void;
}) {
  const [q, setQ] = useState(value);
  const [seen, setSeen] = useState(value);
  const [pushed, setPushed] = useState(value);
  useEffect(() => {
    if (q === value) return;
    const timer = setTimeout(() => {
      setPushed(q);
      onSearch(q);
    }, 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);
  if (value !== seen) {
    setSeen(value);
    if (value !== pushed) setQ(value);
  }
  return (
    <InputGroup className="w-full sm:max-w-64">
      <InputGroupAddon>
        <Search aria-hidden="true" />
      </InputGroupAddon>
      <InputGroupInput
        type="search"
        aria-label={label}
        placeholder={label}
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
    </InputGroup>
  );
}

/** A sortable column heading. The sort lives in the URL. */
export function SortHead({
  id,
  label,
  sort,
  dir,
  onSort,
  className,
}: {
  id: string;
  label: string;
  sort: string;
  dir: "asc" | "desc";
  onSort: (id: string, dir: "asc" | "desc") => void;
  className?: string;
}) {
  const active = sort === id;
  return (
    <TableHead
      className={className}
      aria-sort={active ? (dir === "asc" ? "ascending" : "descending") : "none"}
    >
      <Button
        variant="ghost"
        size="sm"
        className="-ms-2"
        onClick={() => onSort(id, active && dir === "asc" ? "desc" : "asc")}
      >
        {label}
        {active ? (
          dir === "asc" ? (
            <ArrowUp aria-hidden="true" />
          ) : (
            <ArrowDown aria-hidden="true" />
          )
        ) : null}
      </Button>
    </TableHead>
  );
}

/** Previous and next, the range shown and the page size. */
export function Pagination({
  page,
  pages,
  total,
  pageSize,
  onPage,
  onSize,
}: {
  page: number;
  pages: number;
  total: number;
  pageSize: number;
  onPage: (page: number) => void;
  onSize: (size: number) => void;
}) {
  const t = useTranslations("Exams.paging");
  const { n } = useNumbers();
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="text-muted-foreground text-sm" aria-live="polite">
        {t("range", { from: n(from), to: n(to), total: n(total) })}
      </p>
      <div className="flex items-center gap-2">
        <Picker
          label={t("pageSize")}
          items={PAGE_SIZES.map((v) => ({
            value: String(v),
            label: t("perPage", { count: n(v) }),
          }))}
          value={String(pageSize)}
          onChange={(v) => onSize(Number(v))}
        />
        <Button
          variant="outline"
          size="icon"
          aria-label={t("previous")}
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
        >
          <ChevronLeft aria-hidden="true" className="rtl:rotate-180" />
        </Button>
        <span className="text-sm tabular-nums">
          {t("page", { page: n(page), pages: n(pages) })}
        </span>
        <Button
          variant="outline"
          size="icon"
          aria-label={t("next")}
          disabled={page >= pages}
          onClick={() => onPage(page + 1)}
        >
          <ChevronRight aria-hidden="true" className="rtl:rotate-180" />
        </Button>
      </div>
    </div>
  );
}
