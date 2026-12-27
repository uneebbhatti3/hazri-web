"use client";

import { Download, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

import { downloadStudentsCsv } from "../lib/csv";
import { parseFilters } from "../lib/params";
import { exportStudents } from "../services/students.service";

import { useStudentsActions } from "./actions-provider";

/** An Add student button for empty states and the header. */
export function AddStudentButton() {
  const t = useTranslations("Students");
  const { permissions, open, preload } = useStudentsActions();
  if (!permissions.create) return null;
  return (
    <Button
      onClick={(e) => open({ type: "admit" }, e.currentTarget)}
      onPointerEnter={() => preload("admit")}
      onFocus={() => preload("admit")}
    >
      <Plus aria-hidden="true" />
      {t("add")}
    </Button>
  );
}

/** Add student, and Export CSV of every record matching the current filters. */
export function HeaderActions() {
  const t = useTranslations("Students");
  const params = useSearchParams();
  const { permissions } = useStudentsActions();
  const [busy, setBusy] = useState(false);

  async function exportAll() {
    setBusy(true);
    try {
      const filters = parseFilters(Object.fromEntries(params.entries()));
      const rows = await exportStudents(filters);
      downloadStudentsCsv("students", rows, {
        contact: permissions.viewContact,
        fees: permissions.viewFees,
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" onClick={exportAll} disabled={busy}>
        {busy ? (
          <Spinner aria-hidden="true" />
        ) : (
          <Download aria-hidden="true" />
        )}
        {t("exportCsv")}
      </Button>
      <AddStudentButton />
    </div>
  );
}
