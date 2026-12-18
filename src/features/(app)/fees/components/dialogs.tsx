"use client";

import { useTranslations } from "next-intl";
import { useId, useState } from "react";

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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import {
  REASON_MIN,
  type ChallanRow,
  type FeesResult,
} from "@/lib/mock/fees-shared";

import {
  useAdjustChallan,
  useCancelChallan,
  useGenerateChallans,
  useVoidReceipt,
} from "../hooks/use-fees";

import { useFeesActions } from "./fees-actions";
import { Picker, errorKey, useMoney } from "./shared";

function useErrorText() {
  const t = useTranslations("Challans.errors");
  return (result: Extract<FeesResult<unknown>, { ok: false }>) =>
    t(errorKey(result.code));
}

/** A reason of at least REASON_MIN characters: the same rule the data layer enforces. */
function ReasonField({
  value,
  onChange,
  invalid,
}: {
  value: string;
  onChange: (v: string) => void;
  invalid: boolean;
}) {
  const t = useTranslations("Challans.dialog");
  const id = useId();
  return (
    <Field data-invalid={invalid}>
      <FieldLabel htmlFor={id}>{t("reason")}</FieldLabel>
      <Textarea
        id={id}
        value={value}
        rows={3}
        maxLength={200}
        aria-invalid={invalid}
        onChange={(e) => onChange(e.target.value)}
      />
      {invalid ? (
        <FieldError>{t("reasonShort", { min: REASON_MIN })}</FieldError>
      ) : null}
    </Field>
  );
}

function Submit({
  pending,
  label,
  destructive,
}: {
  pending: boolean;
  label: string;
  destructive?: boolean;
}) {
  const t = useTranslations("Challans.dialog");
  return (
    <Button
      type="submit"
      variant={destructive ? "destructive" : "default"}
      disabled={pending}
    >
      {pending ? (
        <>
          <Spinner aria-hidden="true" />
          {t("saving")}
        </>
      ) : (
        label
      )}
    </Button>
  );
}

/** Void and cancel share one shape: a reason, then a confirm that cannot be undone. */
function ReasonDialog({
  title,
  body,
  confirm,
  run,
  onClose,
  done,
}: {
  title: string;
  body: string;
  confirm: string;
  run: (reason: string) => Promise<FeesResult<unknown>>;
  onClose: () => void;
  done: string;
}) {
  const t = useTranslations("Challans.dialog");
  const { announce } = useFeesActions();
  const errorText = useErrorText();
  const [reason, setReason] = useState("");
  const [tried, setTried] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const short = reason.trim().length < REASON_MIN;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setTried(true);
    if (short) return;
    setPending(true);
    setError(null);
    const result = await run(reason.trim());
    setPending(false);
    if (result.ok) {
      announce(done);
      return onClose();
    }
    setError(errorText(result));
  }

  return (
    <AlertDialog open onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        <form onSubmit={submit} className="grid gap-4">
          <AlertDialogHeader>
            <AlertDialogTitle>{title}</AlertDialogTitle>
            <AlertDialogDescription>{body}</AlertDialogDescription>
          </AlertDialogHeader>
          <ReasonField
            value={reason}
            onChange={setReason}
            invalid={tried && short}
          />
          {error ? (
            <p role="alert" className="text-danger text-sm">
              {error}
            </p>
          ) : null}
          <AlertDialogFooter>
            <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
            <Submit pending={pending} label={confirm} destructive />
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function VoidDialog({
  number,
  onClose,
}: {
  number: string;
  onClose: () => void;
}) {
  const t = useTranslations("Challans.dialog.void");
  const voidReceipt = useVoidReceipt();
  return (
    <ReasonDialog
      title={t("title", { number })}
      body={t("body")}
      confirm={t("confirm")}
      done={t("done", { number })}
      onClose={onClose}
      run={(reason) => voidReceipt.mutateAsync({ number, reason })}
    />
  );
}

export function CancelDialog({
  row,
  onClose,
}: {
  row: ChallanRow;
  onClose: () => void;
}) {
  const t = useTranslations("Challans.dialog.cancelChallan");
  const cancel = useCancelChallan();
  return (
    <ReasonDialog
      title={t("title", { number: row.number })}
      body={t("body", { student: row.student })}
      confirm={t("confirm")}
      done={t("done", { number: row.number })}
      onClose={onClose}
      run={(reason) => cancel.mutateAsync({ id: row.id, reason })}
    />
  );
}

export function AdjustDialog({
  row,
  onClose,
}: {
  row: ChallanRow;
  onClose: () => void;
}) {
  const t = useTranslations("Challans.dialog.adjust");
  const td = useTranslations("Challans.dialog");
  const { announce } = useFeesActions();
  const errorText = useErrorText();
  const money = useMoney();
  const adjust = useAdjustChallan();
  const amountId = useId();
  const [kind, setKind] = useState<"discount" | "fine">("discount");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [tried, setTried] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const value = Number(amount);
  const badAmount = !Number.isInteger(value) || value <= 0;
  const short = reason.trim().length < REASON_MIN;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setTried(true);
    if (badAmount || short) return;
    setError(null);
    const result = await adjust.mutateAsync({
      id: row.id,
      input: { kind, amountRupees: value, reason: reason.trim() },
    });
    if (result.ok) {
      announce(t("done", { number: row.number }));
      return onClose();
    }
    setError(errorText(result));
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <form onSubmit={submit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>{t("title", { number: row.number })}</DialogTitle>
            <DialogDescription>
              {t("body", {
                student: row.student,
                balance: money(row.balanceRupees),
              })}
            </DialogDescription>
          </DialogHeader>
          <Field>
            <FieldLabel>{t("kind")}</FieldLabel>
            <Picker
              label={t("kind")}
              value={kind}
              onChange={(v) => setKind(v === "fine" ? "fine" : "discount")}
              items={[
                { value: "discount", label: t("discount") },
                { value: "fine", label: t("fine") },
              ]}
            />
          </Field>
          <Field data-invalid={tried && badAmount}>
            <FieldLabel htmlFor={amountId}>{t("amount")}</FieldLabel>
            <Input
              id={amountId}
              inputMode="numeric"
              value={amount}
              aria-invalid={tried && badAmount}
              onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
            />
            {tried && badAmount ? (
              <FieldError>{t("amountInvalid")}</FieldError>
            ) : null}
          </Field>
          <ReasonField
            value={reason}
            onChange={setReason}
            invalid={tried && short}
          />
          {error ? (
            <p role="alert" className="text-danger text-sm">
              {error}
            </p>
          ) : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              {td("cancel")}
            </Button>
            <Submit pending={adjust.isPending} label={t("confirm")} />
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** Creates this month's challans for every section without them. Running it twice creates nothing the second time. */
export function GenerateDialog({ onClose }: { onClose: () => void }) {
  const t = useTranslations("Challans.dialog.generate");
  const td = useTranslations("Challans.dialog");
  const { announce } = useFeesActions();
  const errorText = useErrorText();
  const generate = useGenerateChallans();
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<
    { id: string; name: string; count: number }[] | null
  >(null);

  async function submit() {
    setError(null);
    const result = await generate.mutateAsync();
    if (!result.ok) return setError(errorText(result));
    setCreated(result.value.created);
    announce(
      t("done", {
        sections: result.value.created.length,
        count: result.value.created.reduce((n, c) => n + c.count, 0),
      }),
    );
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>
            {created === null ? t("body") : null}
          </DialogDescription>
        </DialogHeader>
        {created === null ? null : created.length === 0 ? (
          <p className="text-sm">{t("nothing")}</p>
        ) : (
          <ul className="grid gap-1 text-sm">
            {created.map((c) => (
              <li key={c.id}>
                {t("section", { name: c.name, count: c.count })}
              </li>
            ))}
          </ul>
        )}
        {error ? (
          <p role="alert" className="text-danger text-sm">
            {error}
          </p>
        ) : null}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            {created === null ? td("cancel") : td("close")}
          </Button>
          {created === null ? (
            <Button disabled={generate.isPending} onClick={submit}>
              {generate.isPending ? (
                <>
                  <Spinner aria-hidden="true" />
                  {td("saving")}
                </>
              ) : (
                t("confirm")
              )}
            </Button>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
