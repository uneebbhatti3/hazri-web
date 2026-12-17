"use client";

import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";

import { errorKey } from "../../lib/errors";

export type DialogProps<A> = {
  action: A;
  onClose: () => void;
  finalFocus: () => HTMLElement | null;
};

/** One failed-change message. */
export function ResultError({
  error,
  detail,
}: {
  error: string;
  detail?: string;
}) {
  const t = useTranslations("Students.errors");
  return (
    <div role="alert">
      <FieldError>{t(errorKey(error), { detail: detail ?? "" })}</FieldError>
    </div>
  );
}

/** Messages from every failed field, shown together above the buttons. */
export function ErrorSummary({ messages }: { messages: string[] }) {
  const t = useTranslations("Students.errors");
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
  disabled,
  onCancel,
}: {
  pending: boolean;
  label: string;
  disabled?: boolean;
  onCancel: () => void;
}) {
  const t = useTranslations("Students.dialog");
  return (
    <div className="flex justify-end gap-2">
      <Button type="button" variant="outline" onClick={onCancel}>
        {t("cancel")}
      </Button>
      <Button type="submit" disabled={pending || disabled}>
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
