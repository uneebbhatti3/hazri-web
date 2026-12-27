"use client";

import { CalendarCheck, CalendarPlus, Plus } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import type { View } from "@/lib/mock/staff-shared";

import { useStaffActions } from "./actions-provider";

/** The main action of the view: add staff, mark attendance for the selected date, or record leave. */
export function HeaderActions({ view, date }: { view: View; date: string }) {
  const t = useTranslations("Staff.actions");
  const a = useStaffActions();
  if (view === "directory" && a.permissions.manage) {
    return (
      <Button
        onClick={a.openAdd}
        onPointerEnter={() => a.preload("staff")}
        onFocus={() => a.preload("staff")}
      >
        <Plus aria-hidden="true" />
        {t("add")}
      </Button>
    );
  }
  if (view === "attendance" && a.permissions.mark) {
    return (
      <Button
        onClick={() => a.openMark(date === a.today ? undefined : date)}
        onPointerEnter={() => a.preload("mark")}
        onFocus={() => a.preload("mark")}
      >
        <CalendarCheck aria-hidden="true" />
        {t("mark")}
      </Button>
    );
  }
  if (view === "leave" && a.permissions.leave) {
    return (
      <Button
        onClick={() => a.openRecord()}
        onPointerEnter={() => a.preload("record")}
        onFocus={() => a.preload("record")}
      >
        <CalendarPlus aria-hidden="true" />
        {t("record")}
      </Button>
    );
  }
  return null;
}
