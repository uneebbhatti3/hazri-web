"use client";

import { Copy, MessageCircle } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

import { whatsappNumber } from "../../lib/params";
import { useStudentsActions, type DialogAction } from "../actions-provider";

import type { DialogProps } from "./dialog-parts";

type Props = DialogProps<Extract<DialogAction, { type: "reminder" }>>;

/**
 * A fee reminder to copy or open in WhatsApp. Nothing is sent from here: the
 * office sends it, so the dialog never says it was sent.
 */
export function ReminderDialog({ action, onClose, finalFocus }: Props) {
  const t = useTranslations("Students.dialog.reminder");
  const format = useFormatter();
  const { announce } = useStudentsActions();
  const { row } = action;
  const amount = t("money", {
    amount: format.number(Math.trunc(row.duesPaisa / 100)),
  });
  const templates = {
    en: t("template.en", { name: row.name, amount, days: row.overdueDays }),
    ur: t("template.ur", { name: row.name, amount, days: row.overdueDays }),
  };
  const [language, setLanguage] = useState<"en" | "ur">("en");
  // The text is editable; changing language starts again from that language's template.
  const [edited, setEdited] = useState<Record<"en" | "ur", string | null>>({
    en: null,
    ur: null,
  });
  const message = edited[language] ?? templates[language];
  const languages = [
    { value: "en", label: t("english") },
    { value: "ur", label: t("urdu") },
  ];

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent finalFocus={finalFocus}>
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>
            {t("description", { guardian: row.guardianName })}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <Field>
            <FieldLabel htmlFor="reminder-language">{t("language")}</FieldLabel>
            <Select
              items={languages}
              value={language}
              onValueChange={(v) => v && setLanguage(v as "en" | "ur")}
            >
              <SelectTrigger id="reminder-language" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {languages.map((l) => (
                  <SelectItem key={l.value} value={l.value}>
                    {l.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel htmlFor="reminder-message">{t("message")}</FieldLabel>
            <Textarea
              id="reminder-message"
              rows={6}
              dir={language === "ur" ? "rtl" : "ltr"}
              value={message}
              onChange={(e) =>
                setEdited((prev) => ({ ...prev, [language]: e.target.value }))
              }
            />
          </Field>
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={async () => {
                await navigator.clipboard.writeText(message);
                announce(t("copied"));
              }}
            >
              <Copy aria-hidden="true" />
              {t("copy")}
            </Button>
            {row.guardianPhone ? (
              <Button
                render={
                  <a
                    href={`https://wa.me/${whatsappNumber(row.guardianPhone)}?text=${encodeURIComponent(message)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                }
              >
                <MessageCircle aria-hidden="true" />
                {t("whatsapp")}
              </Button>
            ) : null}
          </div>
          <p className="text-muted-foreground text-xs">{t("note")}</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
