"use client";

import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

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
import { useRouter } from "@/i18n/navigation";
import {
  CATEGORIES,
  DAY_FILTERS,
  EMPLOYMENT_TYPES,
  FLAGS,
  SORTS,
  STAFF_STATUSES,
  type Filters,
} from "@/lib/mock/staff-shared";

import { staffHref } from "../../lib/params";

type Item = { value: string; label: string };

/** Search and filters. Every choice goes into the URL; typing waits a moment and stays responsive. */
export function Toolbar({
  filters,
  designations,
  departments,
}: {
  filters: Filters;
  designations: string[];
  departments: string[];
}) {
  const t = useTranslations("Staff.toolbar");
  const router = useRouter();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [q, setQ] = useState(filters.q);
  const [seen, setSeen] = useState(filters.q);
  const [pushed, setPushed] = useState(filters.q);

  const go = (patch: Record<string, string | number>) => {
    const next = Object.fromEntries(params.entries());
    startTransition(() => {
      router.replace(staffHref({ ...next, page: 1, ...patch }) + "#list", {
        scroll: false,
      });
    });
  };

  useEffect(() => {
    if (q === filters.q) return;
    const timer = setTimeout(() => {
      setPushed(q);
      go({ q });
    }, 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);
  if (filters.q !== seen) {
    setSeen(filters.q);
    if (filters.q !== pushed) setQ(filters.q);
  }

  const all = (label: string): Item => ({ value: "", label });
  const list = (values: readonly string[], key: string): Item[] =>
    values.map((v) => ({ value: v, label: t(`${key}.${v}` as never) }));

  return (
    <div className="flex flex-wrap items-center gap-2" aria-busy={pending}>
      <InputGroup className="w-full sm:max-w-72">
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
      <Pick
        label={t("category")}
        items={list(["all", ...CATEGORIES], "categories")}
        value={filters.category}
        onChange={(v) => go({ category: v })}
      />
      <Pick
        label={t("designation")}
        items={[
          all(t("allDesignations")),
          ...designations.map((d) => ({ value: d, label: d })),
        ]}
        value={filters.designation}
        onChange={(v) => go({ designation: v })}
      />
      <Pick
        label={t("department")}
        items={[
          all(t("allDepartments")),
          ...departments.map((d) => ({ value: d, label: d })),
        ]}
        value={filters.department}
        onChange={(v) => go({ department: v })}
      />
      <Pick
        label={t("type")}
        items={list(["all", ...EMPLOYMENT_TYPES], "types")}
        value={filters.type}
        onChange={(v) => go({ type: v })}
      />
      <Pick
        label={t("status")}
        items={list(STAFF_STATUSES, "statuses")}
        value={filters.status}
        onChange={(v) => go({ status: v })}
      />
      <Pick
        label={t("today")}
        items={list(DAY_FILTERS, "todayOptions")}
        value={filters.today}
        onChange={(v) => go({ today: v })}
      />
      <Pick
        label={t("flag")}
        items={list(FLAGS, "flags")}
        value={filters.flag}
        onChange={(v) => go({ flag: v })}
      />
      <Pick
        label={t("sort")}
        items={list(SORTS, "sorts")}
        value={filters.sort}
        onChange={(v) => go({ sort: v })}
      />
      <Pick
        label={t("direction")}
        items={[
          { value: "asc", label: t("asc") },
          { value: "desc", label: t("desc") },
        ]}
        value={filters.dir}
        onChange={(v) => go({ dir: v })}
      />
    </div>
  );
}

function Pick({
  label,
  items,
  value,
  onChange,
}: {
  label: string;
  items: Item[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Select
      items={items}
      value={value}
      onValueChange={(v) => v !== null && onChange(v)}
    >
      <SelectTrigger aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((i) => (
          <SelectItem key={i.value || "all"} value={i.value}>
            {i.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
