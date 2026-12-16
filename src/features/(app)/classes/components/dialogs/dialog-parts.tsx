"use client";

import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";

export type DialogProps<A> = {
  action: A;
  onClose: () => void;
  finalFocus: () => HTMLElement | null;
};

/** Messages from every failed field, shown together above the buttons. */
export function ErrorSummary({ messages }: { messages: string[] }) {
  const t = useTranslations("Classes.errors");
  if (messages.length === 0) return null;
  return (
    <div
      role="alert"
      className="border-danger/40 grid gap-1 rounded-lg border p-3"
    >
      <p className="text-danger text-sm font-medium">{t("summary")}</p>
      <ul className="grid gap-0.5">
        {messages.map((m, i) => (
          <li key={i}>
            <FieldError>{m}</FieldError>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Cancel and submit, with the submit button keeping its width while saving. */
export function FormButtons({
  pending,
  label,
  onCancel,
}: {
  pending: boolean;
  label: string;
  onCancel: () => void;
}) {
  const t = useTranslations("Classes.dialog");
  return (
    <div className="flex justify-end gap-2">
      <Button type="button" variant="outline" onClick={onCancel}>
        {t("cancel")}
      </Button>
      <Button type="submit" disabled={pending}>
        {pending ? (
          <>
            <Spinner aria-hidden="true" />
            {t("saving")}
          </>
        ) : (
          label
        )}
      </Button>
    </div>
  );
}
