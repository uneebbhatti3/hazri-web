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
  ATTENDANCE_FILTERS,
  FEES_FILTERS,
  RECORD_FILTERS,
  SORTS,
  STATUS_FILTERS,
  type Filters,
  type SectionOption,
} from "@/lib/mock/students-shared";

import { studentsHref } from "../../lib/params";

type Item = { value: string; label: string };

/** Search and filters. Every choice goes into the URL; typing waits a moment and stays responsive. */
export function Toolbar({
  filters,
  sections,
  showFees,
  showAttendance,
}: {
  filters: Filters;
  sections: SectionOption[];
  showFees: boolean;
  showAttendance: boolean;
}) {
  const t = useTranslations("Students.toolbar");
  const router = useRouter();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [q, setQ] = useState(filters.q);
  const [seen, setSeen] = useState(filters.q);
  const [pushed, setPushed] = useState(filters.q);

  const go = (patch: Record<string, string | number>) => {
    const next = Object.fromEntries(params.entries());
    startTransition(() => {
      router.replace(studentsHref({ ...next, page: 1, ...patch }) + "#list", {
        scroll: false,
      });
    });
  };

  // Typing waits about 300 ms before it reaches the URL. A change that came from the URL replaces it.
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

  const classes: Item[] = [
    { value: "", label: t("allClasses") },
    ...[
      ...new Map(
        sections.map((s) => [s.classId, s.label.replace(/-[^-]+$/, "")]),
      ).entries(),
    ].map(([value, label]) => ({ value, label })),
  ];
  const sectionItems: Item[] = [
    { value: "", label: t("allSections") },
    ...sections
      .filter((s) => !filters.class || s.classId === filters.class)
      .map((s) => ({ value: s.id, label: s.label })),
  ];
  const statuses = STATUS_FILTERS.map((v) => ({
    value: v,
    label: t(`statuses.${v}`),
  }));
  const feesOptions = FEES_FILTERS.map((v) => ({
    value: v,
    label: t(`feesOptions.${v}`),
  }));
  const attendanceOptions = ATTENDANCE_FILTERS.map((v) => ({
    value: v,
    label: t(`attendanceOptions.${v}`),
  }));
  const recordOptions = RECORD_FILTERS.map((v) => ({
    value: v,
    label: t(`recordOptions.${v}`),
  }));
  const sorts = SORTS.map((v) => ({ value: v, label: t(`sorts.${v}`) }));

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
        label={t("class")}
        items={classes}
        value={filters.class}
        onChange={(v) => go({ class: v, section: "" })}
      />
      <Pick
        label={t("section")}
        items={sectionItems}
        value={filters.section}
        onChange={(v) => go({ section: v })}
      />
      <Pick
        label={t("status")}
        items={statuses}
        value={filters.status}
        onChange={(v) => go({ status: v })}
      />
      {showFees ? (
        <Pick
          label={t("fees")}
          items={feesOptions}
          value={filters.fees}
          onChange={(v) => go({ fees: v })}
        />
      ) : null}
      {showAttendance ? (
        <Pick
          label={t("attendance")}
          items={attendanceOptions}
          value={filters.attendance}
          onChange={(v) => go({ attendance: v })}
        />
      ) : null}
      <Pick
        label={t("record")}
        items={recordOptions}
        value={filters.record}
        onChange={(v) => go({ record: v })}
      />
      <Pick
        label={t("sort")}
        items={sorts}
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
