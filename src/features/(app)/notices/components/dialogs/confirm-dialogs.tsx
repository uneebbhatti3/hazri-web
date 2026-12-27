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
  useDeleteNotice,
  usePublishNow,
  useUnpublish,
} from "../../hooks/use-notices";
import { errorKey } from "../../lib/errors";
import { useNoticeActions, type Confirm } from "../actions-provider";

/** The one-line confirmations: publish now, unpublish, delete a draft, unpublish several. */
export function ConfirmDialogs({
  confirm,
  onClose,
  finalFocus,
}: {
  confirm: Confirm;
  onClose: () => void;
  finalFocus: () => HTMLElement | null;
}) {
  const t = useTranslations("Notices.confirm");
  const te = useTranslations("Notices.errors");
  const { announce } = useNoticeActions();
  const publish = usePublishNow();
  const unpublish = useUnpublish();
  const del = useDeleteNotice();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const run = async () => {
    setBusy(true);
    setError(null);
    let failed: string | null = null;
    if (confirm.type === "bulkUnpublish") {
      for (const id of confirm.ids) {
        const r = await unpublish.mutateAsync(id);
        if (!r.ok) failed = r.error;
      }
    } else {
      const fn =
        confirm.type === "publish"
          ? publish
          : confirm.type === "unpublish"
            ? unpublish
            : del;
      const r = await fn.mutateAsync(confirm.id);
      if (!r.ok) failed = r.error;
    }
    setBusy(false);
    if (failed) return setError(failed);
    announce(t(`${confirm.type}.done` as never));
    onClose();
  };
  const key = confirm.type;
  const title = "title" in confirm ? confirm.title : "";
  return (
    <AlertDialog open onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent finalFocus={finalFocus}>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {t(
              `${key}.title` as never,
              {
                title,
                count: "ids" in confirm ? confirm.ids.length : 1,
              } as never,
            )}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {t(`${key}.description` as never)}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error ? (
          <div role="alert">
            <FieldError>{te(errorKey(error))}</FieldError>
          </div>
        ) : null}
        <AlertDialogFooter>
          <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
          <Button onClick={run} disabled={busy}>
            {busy ? (
              <>
                <Spinner aria-hidden="true" />
                {t("working")}
              </>
            ) : (
              t(`${key}.confirm` as never)
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
