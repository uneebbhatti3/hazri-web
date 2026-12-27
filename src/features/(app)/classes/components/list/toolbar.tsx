"use client";

import { ChevronsDownUp, ChevronsUpDown, Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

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
import { useRouter } from "@/i18n/navigation";
import {
  SORTS,
  STATUS_FILTERS,
  WINGS,
  type Filters,
} from "@/lib/mock/classes-shared";

import { classesHref } from "../../lib/filters";

/** Search, filters and sort. Every choice goes into the URL, so a view can be shared and survives a refresh. */
export function Toolbar({
  filters,
  onExpandAll,
  onCollapseAll,
}: {
  filters: Filters;
  onExpandAll: () => void;
  onCollapseAll: () => void;
}) {
  const t = useTranslations("Classes.toolbar");
  const tw = useTranslations("Classes.wings");
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState(filters.q);
  const [seen, setSeen] = useState(filters.q);
  const [pushed, setPushed] = useState(filters.q);

  const go = (patch: Record<string, string>) => {
    const next = Object.fromEntries(params.entries());
    router.replace(classesHref({ ...next, ...patch }) + "#list", {
      scroll: false,
    });
  };

  // Typing waits a moment before it reaches the URL. A change that came from the URL
  // (a link, back, "Clear filters") replaces what is typed.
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

  const wings = [
    { value: "all", label: t("allWings") },
    ...WINGS.map((w) => ({ value: w, label: tw(w) })),
  ];
  const statuses = STATUS_FILTERS.map((s) => ({
    value: s,
    label: t(`statuses.${s}`),
  }));
  const sorts = SORTS.map((s) => ({ value: s, label: t(`sorts.${s}`) }));

  return (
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
      <Picker
        label={t("wing")}
        items={wings}
        value={filters.wing}
        onChange={(v) => go({ wing: v })}
      />
      <Picker
        label={t("status")}
        items={statuses}
        value={filters.status}
        onChange={(v) => go({ status: v })}
      />
      <Picker
        label={t("sort")}
        items={sorts}
        value={filters.sort}
        onChange={(v) => go({ sort: v })}
      />
      <div className="ms-auto flex gap-1">
        <Button variant="ghost" size="sm" onClick={onExpandAll}>
          <ChevronsUpDown aria-hidden="true" />
          {t("expandAll")}
        </Button>
        <Button variant="ghost" size="sm" onClick={onCollapseAll}>
          <ChevronsDownUp aria-hidden="true" />
          {t("collapseAll")}
        </Button>
      </div>
    </div>
  );
}

function Picker({
  label,
  items,
  value,
  onChange,
}: {
  label: string;
  items: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Select items={items} value={value} onValueChange={(v) => v && onChange(v)}>
      <SelectTrigger aria-label={label}>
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
