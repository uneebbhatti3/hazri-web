"use client";

import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRouter } from "@/i18n/navigation";

import { attendanceHref } from "../../lib/params";

// April to December of the academic year; the register for a month still to come is empty.
const MONTHS = [
  "2026-04",
  "2026-05",
  "2026-06",
  "2026-07",
  "2026-08",
  "2026-09",
  "2026-10",
  "2026-11",
  "2026-12",
];

/** The section and month for the register, kept in the URL. */
export function RegisterPickers({
  sections,
  section,
  month,
}: {
  sections: { id: string; label: string }[];
  section: string | null;
  month: string;
}) {
  const t = useTranslations("Attendance.register");
  const router = useRouter();
  const params = useSearchParams();
  const go = (patch: Record<string, string>) =>
    router.replace(
      attendanceHref({
        ...Object.fromEntries(params.entries()),
        view: "register",
        ...patch,
      }) + "#register",
      { scroll: false },
    );
  const sectionItems = sections.map((s) => ({ value: s.id, label: s.label }));
  const monthItems = MONTHS.map((m) => ({ value: m, label: m }));
  return (
    <div className="flex flex-wrap gap-2 print:hidden">
      <Select
        items={sectionItems}
        value={section}
        onValueChange={(v) => v && go({ section: v })}
      >
        <SelectTrigger aria-label={t("section")}>
          <SelectValue placeholder={t("section")} />
        </SelectTrigger>
        <SelectContent>
          {sectionItems.map((s) => (
            <SelectItem key={s.value} value={s.value}>
              {s.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        items={monthItems}
        value={month}
        onValueChange={(v) => v && go({ month: v })}
      >
        <SelectTrigger aria-label={t("month")}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {monthItems.map((m) => (
            <SelectItem key={m.value} value={m.value}>
              {m.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
