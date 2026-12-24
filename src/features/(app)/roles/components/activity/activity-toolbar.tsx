"use client";

import { Download } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRouter } from "@/i18n/navigation";
import { AUDIT_ACTIONS, type ActivityFilters } from "@/lib/mock/roles-shared";

import { downloadCsv } from "../../lib/csv";
import { rolesHref } from "../../lib/params";
import { exportAudit } from "../../services/roles.service";

type Item = { value: string; label: string };

/** Activity filters live in the URL. */
export function ActivityToolbar({
  filters,
  actors,
}: {
  filters: ActivityFilters;
  actors: { id: string; name: string }[];
}) {
  const t = useTranslations("Roles.activity");
  const router = useRouter();
  const go = (
    patch: Partial<Record<"type" | "actor" | "from" | "to", string>>,
  ) =>
    router.replace(
      rolesHref({
        view: "activity",
        module: filters.module,
        type: filters.type,
        actor: filters.actor,
        from: filters.from,
        to: filters.to,
        ...patch,
      }) + "#list",
      { scroll: false },
    );
  const types: Item[] = [
    { value: "", label: t("allTypes") },
    ...AUDIT_ACTIONS.map((a) => ({ value: a, label: t(`types.${a}`) })),
  ];
  const people: Item[] = [
    { value: "", label: t("allActors") },
    ...actors.map((a) => ({ value: a.id, label: a.name })),
  ];
  const pick = (
    label: string,
    items: Item[],
    value: string,
    key: "type" | "actor",
  ) => (
    <Select
      items={items}
      value={value}
      onValueChange={(v) => go({ [key]: v ?? "" })}
    >
      <SelectTrigger aria-label={label} className="w-52">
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
  return (
    <div className="flex flex-wrap items-end gap-3">
      {pick(t("type"), types, filters.type, "type")}
      {pick(t("actor"), people, filters.actor, "actor")}
      <Field className="w-auto">
        <FieldLabel htmlFor="activity-from">{t("from")}</FieldLabel>
        <Input
          id="activity-from"
          type="date"
          value={filters.from}
          onChange={(e) => go({ from: e.target.value })}
        />
      </Field>
      <Field className="w-auto">
        <FieldLabel htmlFor="activity-to">{t("to")}</FieldLabel>
        <Input
          id="activity-to"
          type="date"
          value={filters.to}
          onChange={(e) => go({ to: e.target.value })}
        />
      </Field>
      <Button
        variant="outline"
        className="ms-auto"
        onClick={async () => {
          const rows = await exportAudit(filters);
          downloadCsv("activity.csv", [
            [
              t("when"),
              t("actorColumn"),
              t("action"),
              t("target"),
              t("added"),
              t("removed"),
            ],
            ...rows.map((e) => [
              e.at,
              e.actorName,
              t(`types.${e.action}`),
              e.targetName,
              e.added.join(" "),
              e.removed.join(" "),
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
