"use client";

import { CalendarPlus, LogOut, Pencil } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

import { useStaffActions } from "../actions-provider";

/** Edit, record leave and end employment, for whoever may. A former member has none of them. */
export function ProfileActions({
  id,
  name,
  active,
  own,
}: {
  id: string;
  name: string;
  active: boolean;
  own: boolean;
}) {
  const t = useTranslations("Staff.profile.actions");
  const a = useStaffActions();
  if (!active) return null;
  return (
    <div className="flex flex-wrap gap-2 print:hidden">
      {a.permissions.leave && !own ? (
        <Button
          variant="outline"
          onClick={() => a.openRecord(id)}
          onPointerEnter={() => a.preload("record")}
          onFocus={() => a.preload("record")}
        >
          <CalendarPlus aria-hidden="true" />
          {t("recordLeave")}
        </Button>
      ) : null}
      {a.permissions.manage ? (
        <Button
          variant="outline"
          onClick={() => a.openEdit(id)}
          onPointerEnter={() => a.preload("staff")}
          onFocus={() => a.preload("staff")}
        >
          <Pencil aria-hidden="true" />
          {t("edit")}
        </Button>
      ) : null}
      {a.permissions.manage && !own ? (
        <Button
          variant="outline"
          onClick={() => a.openEnd(id, name)}
          onPointerEnter={() => a.preload("end")}
          onFocus={() => a.preload("end")}
        >
          <LogOut aria-hidden="true" />
          {t("end")}
        </Button>
      ) : null}
    </div>
  );
}
