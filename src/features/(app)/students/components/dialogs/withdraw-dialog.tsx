"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { TriangleAlert } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { Controller, useForm } from "react-hook-form";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { TODAY_ISO, WITHDRAWAL_REASONS } from "@/lib/mock/students-shared";

import { useWithdraw } from "../../hooks/use-students";
import { errorKey } from "../../lib/errors";
import {
  withdrawSchema,
  type WithdrawInput,
} from "../../schemas/student.schema";
import { useStudentsActions, type DialogAction } from "../actions-provider";

import { FormButtons, ResultError, type DialogProps } from "./dialog-parts";

type Props = DialogProps<Extract<DialogAction, { type: "withdraw" }>>;

/** Withdraw a student. Records are never deleted, and withdrawing does not clear what they owe. */
export function WithdrawDialog({ action, onClose, finalFocus }: Props) {
  const t = useTranslations("Students.dialog.withdraw");
  const te = useTranslations("Students.errors");
  const format = useFormatter();
  const { announce } = useStudentsActions();
  const { row } = action;
  const withdraw = useWithdraw(row.id);
  const form = useForm<WithdrawInput>({
    resolver: zodResolver(withdrawSchema),
    defaultValues: { reason: "other", date: TODAY_ISO, notes: "" },
  });
  const { errors } = form.formState;
  const reasons = WITHDRAWAL_REASONS.map((r) => ({
    value: r,
    label: t(`reasons.${r}`),
  }));

  const submit = form.handleSubmit(async (input) => {
    const result = await withdraw.mutateAsync(input);
    if (result.ok) {
      announce(t("saved", { name: row.name }));
      return onClose();
    }
    form.setError("root", { message: result.error });
  });

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent finalFocus={finalFocus}>
        <DialogHeader>
          <DialogTitle>{t("title", { name: row.name })}</DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>
        <form noValidate onSubmit={submit} className="grid gap-4">
          {row.duesPaisa > 0 ? (
            <p
              role="alert"
              className="text-warning flex items-start gap-2 text-sm"
            >
              <TriangleAlert
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0"
              />
              {t("dues", {
                amount: t("money", {
                  amount: format.number(Math.trunc(row.duesPaisa / 100)),
                }),
              })}
            </p>
          ) : null}
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="withdraw-reason">{t("reason")}</FieldLabel>
              <Controller
                control={form.control}
                name="reason"
                render={({ field }) => (
                  <Select
                    items={reasons}
                    value={field.value}
                    onValueChange={(v) => v && field.onChange(v)}
                  >
                    <SelectTrigger id="withdraw-reason" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {reasons.map((r) => (
                        <SelectItem key={r.value} value={r.value}>
                          {r.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>
            <Field data-invalid={Boolean(errors.date)}>
              <FieldLabel htmlFor="withdraw-date">{t("date")}</FieldLabel>
              <Input
                id="withdraw-date"
                type="date"
                aria-invalid={Boolean(errors.date)}
                {...form.register("date")}
              />
              {errors.date?.message ? (
                <FieldError>{te(errorKey(errors.date.message))}</FieldError>
              ) : null}
            </Field>
            <Field>
              <FieldLabel htmlFor="withdraw-notes">{t("notes")}</FieldLabel>
              <Textarea
                id="withdraw-notes"
                rows={3}
                {...form.register("notes")}
              />
            </Field>
          </FieldGroup>
          {errors.root?.message ? (
            <ResultError error={errors.root.message} />
          ) : null}
          <FormButtons
            pending={withdraw.isPending}
            label={t("confirm")}
            onCancel={onClose}
          />
        </form>
      </DialogContent>
    </Dialog>
  );
}
