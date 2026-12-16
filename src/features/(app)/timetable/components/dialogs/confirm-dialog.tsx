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
import { Spinner } from "@/components/ui/spinner";

import { useClearSlot, useRemoveSubstitute } from "../../hooks/use-timetable";
import { useTimetableActions, type DialogAction } from "../actions-provider";

import { ResultError, type DialogProps } from "./dialog-parts";

type Props = DialogProps<
  Extract<DialogAction, { type: "confirmClear" | "confirmRemove" }>
>;

/** Confirms clearing a slot or removing a substitute. */
export function ConfirmDialog({ action, onClose, finalFocus }: Props) {
  const t = useTranslations("Timetable.dialog");
  const { announce } = useTimetableActions();
  const clear = useClearSlot();
  const remove = useRemoveSubstitute();
  const [error, setError] = useState<{ error: string; detail?: string } | null>(
    null,
  );
  const isClear = action.type === "confirmClear";
  const mutation = isClear ? clear : remove;

  async function confirm() {
    const result = await mutation.mutateAsync(action.target);
    if (result.ok) {
      announce(t(isClear ? "confirm.cleared" : "confirm.removed"));
      return onClose();
    }
    setError(result);
  }

  return (
    <AlertDialog open onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent finalFocus={finalFocus}>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {t(isClear ? "confirm.clearTitle" : "confirm.removeTitle", {
              slot: action.label,
            })}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {t(isClear ? "confirm.clearBody" : "confirm.removeBody")}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error ? <ResultError {...error} /> : null}
        <AlertDialogFooter>
          <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={confirm}
          >
            {mutation.isPending ? (
              <>
                <Spinner aria-hidden="true" />
                {t("saving")}
              </>
            ) : (
              t(isClear ? "confirm.clear" : "confirm.remove")
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
