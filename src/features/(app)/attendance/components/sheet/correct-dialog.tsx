"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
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
import { STATUSES, type AttendanceStatus } from "@/lib/mock/attendance-shared";

import { useCorrect } from "../../hooks/use-attendance";
import {
  correctSchema,
  type CorrectForm,
} from "../../schemas/attendance.schema";
import { useAttendanceActions, type DialogAction } from "../actions-provider";

import { ResultError, SubmitButtons, type DialogProps } from "./parts";

type Props = DialogProps<Extract<DialogAction, { type: "correct" }>>;

/** Correct one record. A day other than today needs a reason, recorded with the edit. */
export function CorrectDialog({ action, onClose, finalFocus }: Props) {
  const t = useTranslations("Attendance.dialog.correct");
  const ts = useTranslations("Attendance.sheet.status");
  const { announce } = useAttendanceActions();
  const correct = useCorrect();
  const form = useForm<CorrectForm>({
    resolver: zodResolver(correctSchema),
    defaultValues: {
      studentId: action.studentId,
      date: action.date,
      status: action.status as AttendanceStatus,
      note: "",
      reason: "",
    },
  });
  const { errors } = form.formState;
  const items = STATUSES.map((s) => ({ value: s, label: ts(s) }));

  const submit = form.handleSubmit(async (input) => {
    if (action.needsReason && !input.reason)
      return form.setError("reason", { message: "required" });
    const result = await correct.mutateAsync(input);
    if (result.ok) {
      announce(t("saved"));
      return onClose();
    }
    form.setError("root", { message: result.error });
  });

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent finalFocus={finalFocus}>
        <DialogHeader>
          <DialogTitle>{t("title", { name: action.name })}</DialogTitle>
          <DialogDescription>{action.date}</DialogDescription>
        </DialogHeader>
        <form noValidate onSubmit={submit} className="grid gap-4">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="correct-status">{t("status")}</FieldLabel>
              <Controller
                control={form.control}
                name="status"
                render={({ field }) => (
                  <Select
                    items={items}
                    value={field.value}
                    onValueChange={(v) => v && field.onChange(v)}
                  >
                    <SelectTrigger id="correct-status" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {items.map((s) => (
                        <SelectItem key={s.value} value={s.value}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="correct-note">{t("note")}</FieldLabel>
              <Input id="correct-note" {...form.register("note")} />
            </Field>
            {action.needsReason ? (
              <Field data-invalid={Boolean(errors.reason)}>
                <FieldLabel htmlFor="correct-reason">{t("reason")}</FieldLabel>
                <Input
                  id="correct-reason"
                  aria-invalid={Boolean(errors.reason)}
                  {...form.register("reason")}
                />
                {errors.reason ? (
                  <FieldError>{t("reasonRequired")}</FieldError>
                ) : null}
              </Field>
            ) : null}
          </FieldGroup>
          {errors.root?.message ? (
            <ResultError error={errors.root.message} />
          ) : null}
          <SubmitButtons
            pending={correct.isPending}
            label={t("save")}
            onCancel={onClose}
          />
        </form>
      </DialogContent>
    </Dialog>
  );
}
