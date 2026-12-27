"use client";

import {
  Pencil,
  Printer,
  MessageSquareText,
  ArrowRightLeft,
  UserMinus,
} from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

import { useStudentsActions, type RowRef } from "../actions-provider";

/** Edit, Change section, Withdraw, Send reminder and Print. Withdrawn students get Print only. */
export function ProfileActions({
  row,
  active,
}: {
  row: RowRef;
  active: boolean;
}) {
  const t = useTranslations("Students.profile");
  const { permissions, open, preload } = useStudentsActions();
  return (
    <div className="flex flex-wrap gap-2 print:hidden">
      {active && permissions.update ? (
        <Button
          variant="outline"
          onClick={(e) => open({ type: "edit", id: row.id }, e.currentTarget)}
          onPointerEnter={() => preload("edit")}
          onFocus={() => preload("edit")}
        >
          <Pencil aria-hidden="true" />
          {t("edit")}
        </Button>
      ) : null}
      {active && permissions.changeSection ? (
        <Button
          variant="outline"
          onClick={(e) => open({ type: "section", row }, e.currentTarget)}
          onPointerEnter={() => preload("section")}
          onFocus={() => preload("section")}
        >
          <ArrowRightLeft aria-hidden="true" />
          {t("changeSection")}
        </Button>
      ) : null}
      {active && permissions.viewFees && row.duesPaisa > 0 ? (
        <Button
          variant="outline"
          onClick={(e) => open({ type: "reminder", row }, e.currentTarget)}
          onPointerEnter={() => preload("reminder")}
          onFocus={() => preload("reminder")}
        >
          <MessageSquareText aria-hidden="true" />
          {t("reminder")}
        </Button>
      ) : null}
      {active && permissions.withdraw ? (
        <Button
          variant="outline"
          onClick={(e) => open({ type: "withdraw", row }, e.currentTarget)}
          onPointerEnter={() => preload("withdraw")}
          onFocus={() => preload("withdraw")}
        >
          <UserMinus aria-hidden="true" />
          {t("withdraw")}
        </Button>
      ) : null}
      <Button variant="outline" onClick={() => window.print()}>
        <Printer aria-hidden="true" />
        {t("print")}
      </Button>
    </div>
  );
}
