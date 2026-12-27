"use client";

import { useFormatter, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRouter } from "@/i18n/navigation";
import { YEAR_START } from "@/lib/mock/calendar";
import {
  LEAVE_STATUSES,
  LEAVE_TYPES,
  TODAY_ISO,
  type LeaveFilters,
} from "@/lib/mock/staff-shared";

import { staffHref } from "../../lib/params";

type Item = { value: string; label: string };

const months = () => {
  const out: string[] = [];
  for (
    let m = YEAR_START.slice(0, 7);
    m <= TODAY_ISO.slice(0, 7);
    m = new Date(Date.UTC(Number(m.slice(0, 4)), Number(m.slice(5, 7)), 1))
      .toISOString()
      .slice(0, 7)
  )
    out.push(m);
  // Leave can be booked ahead: the month after today too.
  out.push(
    new Date(
      Date.UTC(Number(TODAY_ISO.slice(0, 4)), Number(TODAY_ISO.slice(5, 7)), 1),
    )
      .toISOString()
      .slice(0, 7),
  );
  return out;
};

/** Status, type and month filters, kept in the URL. */
export function LeaveToolbar({ filters }: { filters: LeaveFilters }) {
  const t = useTranslations("Staff.leave");
  const format = useFormatter();
  const router = useRouter();
  const params = useSearchParams();
  const go = (patch: Record<string, string>) =>
    router.replace(
      staffHref({
        ...Object.fromEntries(params.entries()),
        view: "leave",
        ...patch,
      }),
      { scroll: false },
    );
  const statuses: Item[] = ["all", ...LEAVE_STATUSES].map((v) => ({
    value: v,
    label: t(`statusOptions.${v}` as never),
  }));
  const types: Item[] = ["all", ...LEAVE_TYPES].map((v) => ({
    value: v,
    label: t(`typeOptions.${v}` as never),
  }));
  const monthItems: Item[] = [
    { value: "", label: t("allMonths") },
    ...months().map((m) => ({
      value: m,
      label: format.dateTime(new Date(`${m}-01T12:00:00Z`), {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }),
    })),
  ];
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Pick
        label={t("statusFilter")}
        items={statuses}
        value={filters.status}
        onChange={(v) => go({ status: v })}
      />
      <Pick
        label={t("typeFilter")}
        items={types}
        value={filters.type}
        onChange={(v) => go({ type: v })}
      />
      <Pick
        label={t("monthFilter")}
        items={monthItems}
        value={filters.month}
        onChange={(v) => go({ month: v })}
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
