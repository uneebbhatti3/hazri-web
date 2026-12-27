"use client";

import { Download, Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState, useTransition } from "react";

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
import { ACCOUNT_STATUSES, type PeopleFilters } from "@/lib/mock/roles-shared";

import { downloadCsv } from "../../lib/csv";
import { rolesHref } from "../../lib/params";
import { exportAccounts } from "../../services/roles.service";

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
      <SelectTrigger aria-label={label} className="w-44">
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

/** People filters live in the URL, so a filtered list can be shared. */
export function PeopleToolbar({
  filters,
  roles,
}: {
  filters: PeopleFilters;
  roles: { id: string; name: string }[];
}) {
  const t = useTranslations("Roles.people");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [q, setQ] = useState(filters.q);
  const go = (
    patch: Partial<Record<keyof PeopleFilters | "roleFilter", string>>,
  ) =>
    startTransition(() =>
      router.replace(
        rolesHref({
          view: "people",
          q: filters.q,
          roleFilter: filters.role,
          status: filters.status,
          flag: filters.flag,
          staff: filters.staff,
          ...patch,
        }) + "#list",
        { scroll: false },
      ),
    );
  useEffect(() => {
    if (q === filters.q) return;
    const timer = setTimeout(() => go({ q }), 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const roleItems: Item[] = [
    { value: "", label: t("allRoles") },
    ...roles.map((r) => ({ value: r.id, label: r.name })),
  ];
  const statusItems: Item[] = [
    { value: "", label: t("allStatuses") },
    ...ACCOUNT_STATUSES.map((s) => ({ value: s, label: t(`statuses.${s}`) })),
  ];
  const flagItems: Item[] = [
    { value: "", label: t("anyActivity") },
    { value: "stale", label: t("flagStale") },
    { value: "expired", label: t("flagExpired") },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2" aria-busy={pending}>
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
        label={t("role")}
        items={roleItems}
        value={filters.role}
        onChange={(v) => go({ roleFilter: v })}
      />
      <Pick
        label={t("status")}
        items={statusItems}
        value={filters.status}
        onChange={(v) => go({ status: v })}
      />
      <Pick
        label={t("activity")}
        items={flagItems}
        value={filters.flag}
        onChange={(v) => go({ flag: v })}
      />
      <Button
        variant="outline"
        className="ms-auto"
        onClick={async () => {
          const rows = await exportAccounts(filters);
          downloadCsv("people-with-access.csv", [
            [t("person"), t("email"), t("role"), t("status"), t("lastActive")],
            ...rows.map((r) => [
              r.name,
              r.email,
              r.roleName,
              t(`statuses.${r.status}`),
              r.lastActive?.slice(0, 10) ?? "",
            ]),
          ]);
        }}
      >
        <Download aria-hidden="true" />
        {t("export")}
      </Button>
    </div>
  );
}
