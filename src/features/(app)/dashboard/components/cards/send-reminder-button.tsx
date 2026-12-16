"use client";

import { Check, Send } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { Button } from "@/components/ui/button";

// shortcut: marks the reminder as sent in the browser only; wire to the reminders API when it exists.
export function SendReminderButton({ studentName }: { studentName: string }) {
  const t = useTranslations("Dashboard.dues");
  const [sent, setSent] = useState(false);
  return (
    <>
      <Button
        size="xs"
        variant={sent ? "ghost" : "outline"}
        disabled={sent}
        onClick={() => setSent(true)}
        aria-label={sent ? t("reminded") : `${t("remind")}: ${studentName}`}
      >
        {sent ? (
          <Check aria-hidden="true" />
        ) : (
          <Send aria-hidden="true" className="rtl:-scale-x-100" />
        )}
        {sent ? t("reminded") : t("remind")}
      </Button>
      <span role="status" className="sr-only">
        {sent ? t("remindedTo", { name: studentName }) : ""}
      </span>
    </>
  );
}
