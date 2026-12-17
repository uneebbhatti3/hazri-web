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

const KEYS = [
  "notFound",
  "invalid",
  "forbidden",
  "notSchoolDay",
  "future",
  "windowClosed",
  "reasonRequired",
] as const;

/** One failed-change message. */
export function ResultError({
  error,
  detail,
}: {
  error: string;
  detail?: string;
}) {
  const t = useTranslations("Attendance.errors");
  const key = KEYS.find((k) => k === error) ?? "invalid";
  return (
    <div role="alert">
      <FieldError>{t(key, { detail: detail ?? "" })}</FieldError>
    </div>
  );
}

export function SubmitButtons({
  pending,
  label,
  disabled,
  onCancel,
  cancelLabel,
}: {
  pending: boolean;
  label: string;
  disabled?: boolean;
  onCancel: () => void;
  cancelLabel?: string;
}) {
  const t = useTranslations("Attendance.dialog");
  return (
    <div className="flex justify-end gap-2">
      <Button type="button" variant="outline" onClick={onCancel}>
        {cancelLabel ?? t("cancel")}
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
