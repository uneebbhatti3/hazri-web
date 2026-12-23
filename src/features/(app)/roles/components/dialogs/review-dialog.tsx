"use client";

import { TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { entryOf, messageKey } from "@/lib/mock/roles-shared";

import { ResultError, type DialogProps } from "./dialog-parts";

/** Every change, with the sensitive ones marked. Granting a sensitive permission needs an explicit tick. */
export function ReviewDialog({
  added,
  removed,
  pending,
  error,
  onConfirm,
  onClose,
  finalFocus,
}: DialogProps & {
  added: string[];
  removed: string[];
  pending: boolean;
  error: { code: string; detail?: string } | null;
  onConfirm: (confirmSensitive: boolean) => void;
}) {
  const t = useTranslations("Roles.review");
  const tp = useTranslations("Roles.permissions");
  const [ack, setAck] = useState(false);
  const sensitive = added.filter((k) => entryOf(k)?.sensitive);
  const label = (k: string) => tp(`${messageKey(k)}.label` as never);
  const row = (k: string, sign: "+" | "-") => (
    <li
      key={k}
      className={`flex items-center gap-2 text-sm ${entryOf(k)?.sensitive ? "font-medium" : ""}`}
    >
      <span aria-hidden="true" className="w-3 tabular-nums">
        {sign}
      </span>
      <span className="sr-only">
        {sign === "+" ? t("granted") : t("removed")}
      </span>
      {label(k)}
      {entryOf(k)?.sensitive ? (
        <span className="text-warning inline-flex items-center gap-1 text-xs">
          <TriangleAlert aria-hidden="true" className="size-3" />
          {tp("sensitive")}
        </span>
      ) : null}
    </li>
  );
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent finalFocus={finalFocus}>
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>
        <div className="grid max-h-80 gap-3 overflow-y-auto">
          {added.length > 0 ? (
            <section>
              <h3 className="mb-1 text-sm font-medium">
                {t("addedTitle", { count: added.length })}
              </h3>
              <ul className="grid gap-1">{added.map((k) => row(k, "+"))}</ul>
            </section>
          ) : null}
          {removed.length > 0 ? (
            <section>
              <h3 className="mb-1 text-sm font-medium">
                {t("removedTitle", { count: removed.length })}
              </h3>
              <ul className="grid gap-1">{removed.map((k) => row(k, "-"))}</ul>
            </section>
          ) : null}
        </div>
        {sensitive.length > 0 ? (
          <Field orientation="horizontal">
            <Checkbox
              id="review-ack"
              checked={ack}
              onCheckedChange={(c) => setAck(c === true)}
            />
            <FieldLabel htmlFor="review-ack">
              {t("ack", { count: sensitive.length })}
            </FieldLabel>
          </Field>
        ) : null}
        {error ? (
          <ResultError error={error.code} detail={error.detail} />
        ) : null}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            {t("back")}
          </Button>
          <Button
            type="button"
            disabled={pending || (sensitive.length > 0 && !ack)}
            onClick={() => onConfirm(sensitive.length > 0 && ack)}
          >
            {pending ? (
              <>
                <Spinner aria-hidden="true" />
                {t("saving")}
              </>
            ) : (
              t("save")
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
