"use client";

import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState, useTransition } from "react";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Input } from "@/components/ui/input";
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
  GROUPS,
  PRIORITIES,
  STATUSES,
  type Filters,
} from "@/lib/mock/notices-shared";

import { listQuery, noticesHref } from "../../lib/params";

type Item = { value: string; label: string };

function Pick({
  label,
  items,
  value,
  onChange,
}: {
  label: string;
  items: Item[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <Select
      items={items}
      value={value}
      onValueChange={(v) => onChange(v ?? "")}
    >
      <SelectTrigger aria-label={label} className="w-40">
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

/** The filters live in the URL, so a filtered list can be shared and the server does the filtering. */
export function Toolbar({
  filters,
  creators,
}: {
  filters: Filters;
  creators: { id: string; name: string }[];
}) {
  const t = useTranslations("Notices.table");
  const tt = useTranslations("Notices");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [q, setQ] = useState(filters.q);
  const go = (patch: Partial<Record<keyof Filters, string>>) =>
    startTransition(() =>
      router.replace(
        noticesHref({ ...listQuery(filters), ...patch }) + "#list",
        { scroll: false },
      ),
    );
  useEffect(() => {
    if (q === filters.q) return;
    const timer = setTimeout(() => go({ q }), 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const all = (label: string): Item => ({ value: "", label });
  return (
    <div className="grid gap-2" aria-busy={pending}>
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
        <Pick
          label={t("status")}
          value={filters.status}
          onChange={(v) => go({ status: v })}
          items={[
            all(t("allStatuses")),
            ...STATUSES.map((s) => ({ value: s, label: tt(`statuses.${s}`) })),
          ]}
        />
        <Pick
          label={t("category")}
          value={filters.category}
          onChange={(v) => go({ category: v })}
          items={[
            all(t("allCategories")),
            ...CATEGORIES.map((c) => ({
              value: c,
              label: tt(`categories.${c}` as never),
            })),
          ]}
        />
        <Pick
          label={t("audience")}
          value={filters.audience}
          onChange={(v) => go({ audience: v })}
          items={[
            all(t("allAudiences")),
            ...GROUPS.map((g) => ({
              value: g,
              label: tt(`audience.groups.${g}`),
            })),
          ]}
        />
        <Pick
          label={t("priority")}
          value={filters.priority}
          onChange={(v) => go({ priority: v })}
          items={[
            all(t("allPriorities")),
            ...PRIORITIES.map((p) => ({
              value: p,
              label: tt(`priorities.${p}`),
            })),
          ]}
        />
        <Pick
          label={t("creator")}
          value={filters.by}
          onChange={(v) => go({ by: v })}
          items={[
            all(t("allCreators")),
            ...creators.map((c) => ({ value: c.id, label: c.name })),
          ]}
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <label className="text-muted-foreground flex items-center gap-2 text-sm">
          {t("from")}
          <Input
            type="date"
            className="w-40"
            value={filters.from}
            max={filters.to || undefined}
            onChange={(e) => go({ from: e.target.value })}
          />
        </label>
        <label className="text-muted-foreground flex items-center gap-2 text-sm">
          {t("to")}
          <Input
            type="date"
            className="w-40"
            value={filters.to}
            min={filters.from || undefined}
            onChange={(e) => go({ to: e.target.value })}
          />
        </label>
      </div>
    </div>
  );
}
