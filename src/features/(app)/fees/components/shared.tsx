"use client";

import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Search,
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
import { PAGE_SIZES, type ChallanStatus } from "@/lib/mock/fees-shared";

/** "Rs 1,572,900" in the active language. */
export function useMoney() {
  const t = useTranslations("Challans");
  const format = useFormatter();
  return (rupees: number) => t("money", { amount: format.number(rupees) });
}

const KARACHI = "Asia/Karachi";

/** Dates and times in the active language. Dates arrive as YYYY-MM-DD or an ISO time with its offset. */
export function useDates() {
  const format = useFormatter();
  const at = (iso: string) =>
    new Date(iso.length === 10 ? `${iso}T12:00:00+05:00` : iso);
  return {
    day: (iso: string) =>
      format.dateTime(at(iso), {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: KARACHI,
      }),
    time: (iso: string) =>
      format.dateTime(at(iso), {
        hour: "numeric",
        minute: "2-digit",
        timeZone: KARACHI,
      }),
    dayTime: (iso: string) =>
      format.dateTime(at(iso), {
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
        timeZone: KARACHI,
      }),
    month: (key: string) =>
      format.dateTime(at(`${key}-15`), {
        month: "long",
        year: "numeric",
        timeZone: KARACHI,
      }),
  };
}

const STATUS_VARIANT = {
  paid: "secondary",
  partial: "outline",
  unpaid: "outline",
  overdue: "destructive",
  valid: "secondary",
  voided: "destructive",
} as const;

/** Status is always text; the badge colour only repeats it. */
export function StatusBadge({
  status,
}: {
  status: ChallanStatus | "valid" | "voided";
}) {
  const t = useTranslations("Challans.status");
  return <Badge variant={STATUS_VARIANT[status]}>{t(status)}</Badge>;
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
  const t = useTranslations("Challans.paging");
  const format = useFormatter();
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="text-muted-foreground text-sm" aria-live="polite">
        {t("range", {
          from: format.number(from),
          to: format.number(to),
          total: format.number(total),
        })}
      </p>
      <div className="flex items-center gap-2">
        <Picker
          label={t("pageSize")}
          items={PAGE_SIZES.map((n) => ({
            value: String(n),
            label: t("perPage", { count: format.number(n) }),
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
          {t("page", {
            page: format.number(page),
            pages: format.number(pages),
          })}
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

const LINE_KEYS = [
  "tuition",
  "activities",
  "library",
  "development",
  "concession",
  "discount",
  "fine",
] as const;
/** A key in "Challans.print.line" for a challan line. */
export const lineKey = (l: { id: string; kind: string }) =>
  LINE_KEYS.find((k) => k === (l.kind === "head" ? l.id : l.kind)) ?? "tuition";

const ERROR_CODES = [
  "FEES_FORBIDDEN",
  "FEES_NOT_FOUND",
  "FEES_BALANCE_CHANGED",
  "FEES_OVERPAYMENT",
  "FEES_REFERENCE_REQUIRED",
  "FEES_AMOUNT_INVALID",
  "FEES_ALREADY_VOIDED",
  "FEES_HAS_PAYMENTS",
  "FEES_REASON_REQUIRED",
  "FEES_ADJUST_BELOW_PAID",
  "FEES_KEY_REUSED",
] as const;
/** A key in "Challans.errors" for an error code from the data layer. */
export const errorKey = (code: string) =>
  ERROR_CODES.find((c) => c === code) ?? "FEES_AMOUNT_INVALID";
