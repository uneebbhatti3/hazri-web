"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";

import {
  useDeleteClass,
  useDeleteSection,
} from "../../hooks/use-class-mutations";
import { errorKey } from "../../lib/errors";
import { useClassesActions, type DialogAction } from "../actions-provider";

import type { DialogProps } from "./dialog-parts";

type Props = DialogProps<
  Extract<DialogAction, { type: "deleteClass" | "deleteSection" }>
>;

/**
 * Confirms a delete. A class with sections, or a section with students,
 * cannot be deleted: the reason is shown and the button stays disabled.
 */
export function DeleteDialog({ action, onClose, finalFocus }: Props) {
  const t = useTranslations("Classes");
  const { announce } = useClassesActions();
  const removeClass = useDeleteClass();
  const removeSection = useDeleteSection();
  const [error, setError] = useState<string | null>(null);

  const isClass = action.type === "deleteClass";
  const name = isClass ? action.cls.name : action.section.label;
  const blocked = isClass
    ? action.cls.sectionCount > 0
      ? t("dialog.delete.hasSections", { count: action.cls.sectionCount })
      : null
    : action.section.strength > 0
      ? t("dialog.delete.hasStudents", { count: action.section.strength })
      : null;
  const mutation = isClass ? removeClass : removeSection;

  async function confirm() {
    const id = isClass ? action.cls.id : action.section.id;
    const result = await mutation.mutateAsync(id);
    if (result.ok) {
      announce(t("dialog.delete.deleted", { name }));
      return onClose();
    }
    setError(result.error);
  }

  return (
    <AlertDialog open onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent finalFocus={finalFocus}>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {t("dialog.delete.title", { name })}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {blocked ??
              t(
                isClass
                  ? "dialog.delete.classBody"
                  : "dialog.delete.sectionBody",
              )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error ? (
          <FieldError>{t(`errors.${errorKey(error)}`)}</FieldError>
        ) : null}
        <AlertDialogFooter>
          <AlertDialogCancel>{t("dialog.cancel")}</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={Boolean(blocked) || mutation.isPending}
            onClick={confirm}
          >
            {mutation.isPending ? (
              <>
                <Spinner aria-hidden="true" />
                {t("dialog.saving")}
              </>
            ) : (
              t("dialog.delete.confirm")
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
