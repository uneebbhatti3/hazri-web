"use client";

import { Clock, Download, Printer } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

import { useTimetableActions } from "./actions-provider";

/** Print, Export CSV (the board on screen) and Period timings (permission-gated). */
export function HeaderActions({ showExport }: { showExport: boolean }) {
  const t = useTranslations("Timetable");
  const { permissions, open, preload, exportCsv } = useTimetableActions();
  return (
    <div className="flex flex-wrap gap-2 print:hidden">
      <Button variant="outline" onClick={() => window.print()}>
        <Printer aria-hidden="true" />
        {t("print")}
      </Button>
      {showExport ? (
        <Button variant="outline" onClick={exportCsv}>
          <Download aria-hidden="true" />
          {t("exportCsv")}
        </Button>
      ) : null}
      {permissions.manageTimings ? (
        <Button
          onClick={(e) => open({ type: "timings" }, e.currentTarget)}
          onPointerEnter={() => preload("timings")}
          onFocus={() => preload("timings")}
        >
          <Clock aria-hidden="true" />
          {t("timingsButton")}
        </Button>
      ) : null}
    </div>
  );
}
