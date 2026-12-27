"use client";

import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

import { useTimetableActions } from "../actions-provider";

/** The first step for a section with no timetable: add its first period. */
export function AddFirstPeriod({
  sectionId,
  label,
}: {
  sectionId: string;
  label: string;
}) {
  const t = useTranslations("Timetable.board");
  const { permissions, open, preload } = useTimetableActions();
  if (!permissions.editSlots) return null;
  return (
    <Button
      onClick={(e) =>
        open(
          { type: "slot", target: { sectionId, day: "mon", period: 1 }, label },
          e.currentTarget,
        )
      }
      onPointerEnter={() => preload("slot")}
      onFocus={() => preload("slot")}
    >
      <Plus aria-hidden="true" />
      {t("addFirstPeriod")}
    </Button>
  );
}
