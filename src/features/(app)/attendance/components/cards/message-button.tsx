"use client";

import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import type { AtRiskRow } from "@/lib/mock/attendance-shared";

import { useAttendanceActions } from "../actions-provider";

/** Opens the absence message dialog for a student. */
export function MessageButton({ row }: { row: AtRiskRow }) {
  const t = useTranslations("Attendance.atRisk");
  const { open, preload } = useAttendanceActions();
  return (
    <Button
      size="sm"
      variant="outline"
      onClick={(e) =>
        open(
          {
            type: "message",
            name: row.name,
            sectionLabel: row.sectionLabel,
            guardianName: row.guardianName,
            guardianPhone: row.guardianPhone,
            absentDays: row.absentDays,
          },
          e.currentTarget,
        )
      }
      onPointerEnter={() => preload("message")}
      onFocus={() => preload("message")}
    >
      {t("message")}
    </Button>
  );
}
