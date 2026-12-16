"use client";

import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRouter } from "@/i18n/navigation";
import { VIEWS, type View } from "@/lib/mock/timetable-shared";

import { timetableHref } from "../../lib/params";

/** Writes one or more params to the URL, keeping the rest, and stays on the board. */
function useGo() {
  const router = useRouter();
  const params = useSearchParams();
  return (patch: Record<string, string | null>) => {
    const next = Object.fromEntries(params.entries());
    router.replace(timetableHref({ ...next, ...patch }) + "#board", {
      scroll: false,
    });
  };
}

/** The Today, By section and By teacher switch. The view lives in the URL. */
export function ViewSwitcher({
  view,
  locked,
}: {
  view: View;
  locked: boolean;
}) {
  const t = useTranslations("Timetable.board.views");
  const go = useGo();
  if (locked) return null;
  return (
    <Tabs
      value={view}
      onValueChange={(v) => go({ view: String(v), issue: null })}
      className="print:hidden"
    >
      <TabsList>
        {VIEWS.map((v) => (
          <TabsTrigger key={v} value={v}>
            {t(v)}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}

export function SectionPicker({
  value,
  sections,
}: {
  value: string | null;
  sections: { id: string; label: string }[];
}) {
  const t = useTranslations("Timetable.board");
  const go = useGo();
  const items = sections.map((s) => ({ value: s.id, label: s.label }));
  return (
    <Select
      items={items}
      value={value}
      onValueChange={(v) => v && go({ section: v, issue: null })}
    >
      <SelectTrigger
        aria-label={t("pickSection")}
        className="min-w-40 print:hidden"
      >
        <SelectValue placeholder={t("pickSection")} />
      </SelectTrigger>
      <SelectContent>
        {items.map((s) => (
          <SelectItem key={s.value} value={s.value}>
            {s.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** A teacher picker with a search box above the list. */
export function TeacherPicker({
  value,
  teachers,
}: {
  value: string | null;
  teachers: { id: string; name: string }[];
}) {
  const t = useTranslations("Timetable.board");
  const go = useGo();
  const [query, setQuery] = useState("");
  const shown = teachers.filter(
    (x) =>
      x.id === value ||
      x.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const items = shown.map((x) => ({ value: x.id, label: x.name }));
  return (
    <div className="flex flex-wrap items-center gap-2 print:hidden">
      <InputGroup className="w-48">
        <InputGroupAddon>
          <Search aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          aria-label={t("searchTeacher")}
          placeholder={t("searchTeacher")}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </InputGroup>
      <Select
        items={items}
        value={value}
        onValueChange={(v) => v && go({ teacher: v, issue: null })}
      >
        <SelectTrigger aria-label={t("pickTeacher")} className="min-w-48">
          <SelectValue placeholder={t("pickTeacher")} />
        </SelectTrigger>
        <SelectContent>
          {items.map((x) => (
            <SelectItem key={x.value} value={x.value}>
              {x.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
