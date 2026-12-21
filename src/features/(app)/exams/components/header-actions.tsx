"use client";

import { Download, Plus, Printer } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import type { ExamFilters } from "@/lib/mock/exams-shared";

import { useExportCsv } from "../hooks/use-exams";
import { overviewHref } from "../lib/params";

import { useExamsActions } from "./exams-actions";
import { Picker, useGo, useNumbers } from "./shared";

/** Term selector and the page-level actions, each shown only to a role that may use it. */
export function HeaderActions({ filters }: { filters: ExamFilters }) {
  const t = useTranslations("Exams.actions");
  const { can, open, print, printing, announce } = useExamsActions();
  const { n } = useNumbers();
  const go = useGo(overviewHref);
  const exporter = useExportCsv();

  async function exportCsv() {
    const result = await exporter.mutateAsync(filters);
    if (!result.ok) return announce(t("exportFailed"));
    const url = URL.createObjectURL(
      new Blob([`﻿${result.value}`], { type: "text/csv;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "exams.csv";
    a.click();
    URL.revokeObjectURL(url);
    announce(t("exported"));
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Picker
        label={t("term")}
        items={[
          { value: "all", label: t("allTerms") },
          { value: "1", label: t("termOption", { term: n(1) }) },
          { value: "2", label: t("termOption", { term: n(2) }) },
        ]}
        value={String(filters.term)}
        onChange={(v) => go({ term: v })}
      />
      <Button
        variant="outline"
        disabled={printing}
        onClick={() =>
          print({ kind: "dateSheet", grade: filters.grade ?? undefined })
        }
      >
        <Printer aria-hidden="true" />
        {t("printDateSheet")}
      </Button>
      <Button
        variant="outline"
        disabled={exporter.isPending}
        onClick={() => void exportCsv()}
      >
        <Download aria-hidden="true" />
        {t("export")}
      </Button>
      {can("exams.create") ? (
        <Button onClick={() => open({ type: "exam" })}>
          <Plus aria-hidden="true" />
          {t("create")}
        </Button>
      ) : null}
    </div>
  );
}
