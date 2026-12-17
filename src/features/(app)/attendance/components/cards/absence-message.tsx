"use client";

import { useTranslations } from "next-intl";

import { MessageDialog } from "@/components/(app)/message-dialog";

import { useAttendanceActions, type DialogAction } from "../actions-provider";
import type { DialogProps } from "../sheet/parts";

type Props = DialogProps<Extract<DialogAction, { type: "message" }>>;

/** An absence message to copy or open in WhatsApp. Nothing is sent from here. */
export function AbsenceMessage({ action, onClose, finalFocus }: Props) {
  const t = useTranslations("Attendance.message");
  const { announce } = useAttendanceActions();
  const values = { name: action.name, days: action.absentDays };
  return (
    <MessageDialog
      title={t("title")}
      description={t("description", { guardian: action.guardianName })}
      templates={{ en: t("template.en", values), ur: t("template.ur", values) }}
      phone={action.guardianPhone}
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
