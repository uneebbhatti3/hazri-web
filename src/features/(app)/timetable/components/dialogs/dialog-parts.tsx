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

/** One failed-change message, with the section a teacher is already in when that is the reason. */
export function ResultError({
  error,
  detail,
}: {
  error: string;
  detail?: string;
}) {
  const t = useTranslations("Timetable.errors");
  return (
    <div role="alert">
      <FieldError>{t(errorKey(error), { section: detail ?? "" })}</FieldError>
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
  const t = useTranslations("Timetable.dialog");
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
