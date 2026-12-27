"use client";

import { Download, Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldLabel } from "@/components/ui/field";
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
import { MODULES } from "@/lib/mock/roles-shared";

import { downloadCsv } from "../../lib/csv";
import { rolesHref, type MatrixFilters } from "../../lib/params";

type Props = {
  filters: MatrixFilters;
  roles: { id: string; name: string; people: number }[];
  granted: Record<string, readonly string[]>;
  permissions: { key: string; label: string }[];
  csv: { header: string[]; rows: string[][] };
};

/** Matrix filters live in the URL. "Who can do this?" answers from data already on the page. */
export function MatrixToolbar({
  filters,
  roles,
  granted,
  permissions,
  csv,
}: Props) {
  const t = useTranslations("Roles.matrix");
  const tp = useTranslations("Roles.permissions");
  const router = useRouter();
  const [q, setQ] = useState(filters.mq);
  const [who, setWho] = useState("");

  const go = (patch: Partial<Record<string, string | boolean>>) =>
    router.replace(
      rolesHref({
        view: "matrix",
        module: filters.module === "all" ? "" : filters.module,
        sensitive: filters.sensitive,
        differ: filters.differ,
        mq: filters.mq,
        ...patch,
      }),
      { scroll: false },
    );
  useEffect(() => {
    if (q === filters.mq) return;
    const timer = setTimeout(() => go({ mq: q }), 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const modules = [
    { value: "all", label: t("allModules") },
    ...MODULES.map((m) => ({ value: m, label: tp(`modules.${m}` as never) })),
  ];
  const items = permissions.map((p) => ({ value: p.key, label: p.label }));
  const holders = who ? roles.filter((r) => granted[r.id]?.includes(who)) : [];

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-3">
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
        <Select
          items={modules}
          value={filters.module}
          onValueChange={(v) => v && go({ module: v === "all" ? "" : v })}
        >
          <SelectTrigger aria-label={t("module")} className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {modules.map((m) => (
              <SelectItem key={m.value} value={m.value}>
                {m.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Field orientation="horizontal" className="w-auto">
          <Checkbox
            id="matrix-sensitive"
            checked={filters.sensitive}
            onCheckedChange={(c) => go({ sensitive: c === true })}
          />
          <FieldLabel htmlFor="matrix-sensitive">
            {t("sensitiveOnly")}
          </FieldLabel>
        </Field>
        <Field orientation="horizontal" className="w-auto">
          <Checkbox
            id="matrix-differ"
            checked={filters.differ}
            onCheckedChange={(c) => go({ differ: c === true })}
          />
          <FieldLabel htmlFor="matrix-differ">{t("differOnly")}</FieldLabel>
        </Field>
        <Button
          variant="outline"
          className="ms-auto"
          onClick={() =>
            downloadCsv("permission-matrix.csv", [csv.header, ...csv.rows])
          }
        >
          <Download aria-hidden="true" />
          {t("export")}
        </Button>
      </div>
      <div className="grid gap-2 rounded-xl border p-3 sm:grid-cols-[minmax(0,20rem)_1fr] sm:items-center">
        <Select
          items={items}
          value={who}
          onValueChange={(v) => setWho(v ?? "")}
        >
          <SelectTrigger aria-label={t("whoCan")} className="w-full">
            <SelectValue placeholder={t("whoCan")} />
          </SelectTrigger>
          <SelectContent>
            {items.map((i) => (
              <SelectItem key={i.value} value={i.value}>
                {i.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-sm" aria-live="polite">
          {!who
            ? t("whoCanHint")
            : holders.length === 0
              ? t("whoCanNone")
              : holders
                  .map((r) =>
                    t("whoCanRole", { role: r.name, count: r.people }),
                  )
                  .join(" · ")}
        </p>
      </div>
    </div>
  );
}
