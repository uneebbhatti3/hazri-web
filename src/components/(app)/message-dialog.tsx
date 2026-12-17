"use client";

import { Copy, MessageCircle } from "lucide-react";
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

export type MessageLabels = {
  language: string;
  english: string;
  urdu: string;
  message: string;
  copy: string;
  whatsapp: string;
  note: string;
};

/** "0300-0000123" as the number WhatsApp wants. */
const whatsappNumber = (phone: string) =>
  `92${phone.replace(/\D/g, "").slice(1)}`;

/**
 * A message to copy or open in WhatsApp, in English or Urdu and editable. Nothing is
 * sent from here: the office sends it, so the dialog never says it was sent.
 */
export function MessageDialog({
  title,
  description,
  templates,
  phone,
  labels,
  onCopied,
  onClose,
  finalFocus,
}: {
  title: string;
  description: string;
  templates: { en: string; ur: string };
  phone: string;
  labels: MessageLabels;
  onCopied: () => void;
  onClose: () => void;
  finalFocus: () => HTMLElement | null;
}) {
  const [language, setLanguage] = useState<"en" | "ur">("en");
  // Changing language starts again from that language's template.
  const [edited, setEdited] = useState<Record<"en" | "ur", string | null>>({
    en: null,
    ur: null,
  });
  const message = edited[language] ?? templates[language];
  const languages = [
    { value: "en", label: labels.english },
    { value: "ur", label: labels.urdu },
  ];

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent finalFocus={finalFocus}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <Field>
            <FieldLabel htmlFor="message-language">
              {labels.language}
            </FieldLabel>
            <Select
              items={languages}
              value={language}
              onValueChange={(v) => v && setLanguage(v as "en" | "ur")}
            >
              <SelectTrigger id="message-language" className="w-full">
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
            <FieldLabel htmlFor="message-text">{labels.message}</FieldLabel>
            <Textarea
              id="message-text"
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
                onCopied();
              }}
            >
              <Copy aria-hidden="true" />
              {labels.copy}
            </Button>
            {phone ? (
              <Button
                render={
                  <a
                    href={`https://wa.me/${whatsappNumber(phone)}?text=${encodeURIComponent(message)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                }
              >
                <MessageCircle aria-hidden="true" />
                {labels.whatsapp}
              </Button>
            ) : null}
          </div>
          <p className="text-muted-foreground text-xs">{labels.note}</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
