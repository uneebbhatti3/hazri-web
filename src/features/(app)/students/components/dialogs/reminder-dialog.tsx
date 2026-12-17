"use client";

import { useFormatter, useTranslations } from "next-intl";

import { MessageDialog } from "@/components/(app)/message-dialog";

import { useStudentsActions, type DialogAction } from "../actions-provider";

import type { DialogProps } from "./dialog-parts";

type Props = DialogProps<Extract<DialogAction, { type: "reminder" }>>;

/** A fee reminder to copy or open in WhatsApp. Nothing is sent from here. */
export function ReminderDialog({ action, onClose, finalFocus }: Props) {
  const t = useTranslations("Students.dialog.reminder");
  const format = useFormatter();
  const { announce } = useStudentsActions();
  const { row } = action;
  const amount = t("money", {
    amount: format.number(Math.trunc(row.duesPaisa / 100)),
  });
  const values = { name: row.name, amount, days: row.overdueDays };
  return (
    <MessageDialog
      title={t("title")}
      description={t("description", { guardian: row.guardianName })}
      templates={{ en: t("template.en", values), ur: t("template.ur", values) }}
      phone={row.guardianPhone}
      labels={{
        language: t("language"),
        english: t("english"),
        urdu: t("urdu"),
        message: t("message"),
        copy: t("copy"),
        whatsapp: t("whatsapp"),
        note: t("note"),
      }}
      onCopied={() => announce(t("copied"))}
      onClose={onClose}
      finalFocus={finalFocus}
    />
  );
}
