"use client";

import { Download, Pencil, Printer } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

import { useAttendanceActions } from "./actions-provider";

/** Mark attendance (a section picker, then the sheet), Export CSV and Print. */
export function HeaderActions({ date }: { date: string }) {
  const t = useTranslations("Attendance");
  const { permissions, open, preload, exportCsv } = useAttendanceActions();
  return (
    <div className="flex flex-wrap gap-2 print:hidden">
      {permissions.mark ? (
        <Button
          onClick={(e) => open({ type: "pick", date }, e.currentTarget)}
          onPointerEnter={() => preload("pick")}
          onFocus={() => preload("pick")}
        >
          <Pencil aria-hidden="true" />
          {t("mark")}
        </Button>
      ) : null}
      {permissions.export ? (
        <Button variant="outline" onClick={exportCsv}>
          <Download aria-hidden="true" />
          {t("exportCsv")}
        </Button>
      ) : null}
      <Button variant="outline" onClick={() => window.print()}>
        <Printer aria-hidden="true" />
        {t("print")}
      </Button>
    </div>
  );
}

/** A small "Mark now" button for a section, used in the panels and the table. */
export function MarkButton({
  sectionId,
  date,
  label,
  variant = "default",
}: {
  sectionId: string;
  date: string;
  label: string;
  variant?: "default" | "outline";
}) {
  const t = useTranslations("Attendance");
  const { permissions, open, preload } = useAttendanceActions();
  if (!permissions.mark) return null;
  return (
    <Button
      size="sm"
      variant={variant}
      onClick={(e) => open({ type: "mark", sectionId, date }, e.currentTarget)}
      onPointerEnter={() => preload("mark")}
      onFocus={() => preload("mark")}
    >
      {label || t("markNow")}
    </Button>
  );
}
