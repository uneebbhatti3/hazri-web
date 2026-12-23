"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { TriangleAlert } from "lucide-react";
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
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { END_REASONS, TODAY_ISO } from "@/lib/mock/staff-shared";

import { useEndEmployment, useEndImpact } from "../../hooks/use-staff";
import { errorKey } from "../../lib/errors";
import { endSchema, type EndInput } from "../../schemas/staff.schema";
import { useStaffActions } from "../actions-provider";

import { FormButtons, ResultError, type SheetProps } from "./dialog-parts";

/** End someone's employment. Shows what their leaving leaves open first; nothing is reassigned for you. */
export function EndDialog({
  id,
  name,
  onClose,
  finalFocus,
}: SheetProps & { id: string; name: string }) {
  const t = useTranslations("Staff.end");
  const te = useTranslations("Staff.errors");
  const { announce } = useStaffActions();
  const impact = useEndImpact(id);
  const end = useEndEmployment(id);
  const form = useForm<EndInput>({
    resolver: zodResolver(endSchema),
    defaultValues: { date: TODAY_ISO, reason: "resigned", notes: "" },
  });
  const { errors } = form.formState;
  const reasons = END_REASONS.map((r) => ({
    value: r,
    label: t(`reasons.${r}`),
  }));

  const submit = form.handleSubmit(async (input) => {
    const result = await end.mutateAsync(input);
    if (result.ok) {
      announce(t("saved", { name }));
      return onClose();
    }
    form.setError("root", { message: result.error });
  });
  const i = impact.data;
  const opens =
    i &&
    (i.classTeacherOf.length > 0 ||
      i.weeklyPeriods > 0 ||
      i.pendingLeave > 0 ||
      i.hasLogin);

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent finalFocus={finalFocus}>
        <DialogHeader>
          <DialogTitle>{t("title", { name })}</DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>
        <form noValidate onSubmit={submit} className="grid gap-4">
          {impact.isPending ? (
            <Skeleton className="h-16" />
          ) : opens ? (
            <div
              role="status"
              className="border-warning/40 flex items-start gap-2 rounded-lg border p-3 text-sm"
            >
              <TriangleAlert
                aria-hidden="true"
                className="text-warning mt-0.5 size-4 shrink-0"
              />
              <ul className="grid gap-1">
                {i.classTeacherOf.length > 0 ? (
                  <li>
                    {t("impactClassTeacher", {
                      sections: i.classTeacherOf.map((s) => s.label).join(", "),
                    })}
                  </li>
                ) : null}
                {i.weeklyPeriods > 0 ? (
                  <li>
                    {t("impactPeriods", {
                      periods: i.weeklyPeriods,
                      sections: i.sections,
                    })}
                  </li>
                ) : null}
                {i.pendingLeave > 0 ? (
                  <li>{t("impactLeave", { count: i.pendingLeave })}</li>
                ) : null}
                {i.hasLogin ? <li>{t("impactLogin")}</li> : null}
              </ul>
            </div>
          ) : null}
          <FieldGroup>
            <Field data-invalid={Boolean(errors.date)}>
              <FieldLabel htmlFor="end-date">{t("date")}</FieldLabel>
              <Input
                id="end-date"
                type="date"
                max={TODAY_ISO}
                aria-invalid={Boolean(errors.date)}
                {...form.register("date")}
              />
              {errors.date?.message ? (
                <FieldError>{te(errorKey(errors.date.message))}</FieldError>
              ) : null}
            </Field>
            <Field>
              <FieldLabel htmlFor="end-reason">{t("reason")}</FieldLabel>
              <Controller
                control={form.control}
                name="reason"
                render={({ field }) => (
                  <Select
                    items={reasons}
                    value={field.value}
                    onValueChange={(v) => v && field.onChange(v)}
                  >
                    <SelectTrigger id="end-reason" className="w-full">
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
            <Field>
              <FieldLabel htmlFor="end-notes">{t("notes")}</FieldLabel>
              <Textarea id="end-notes" rows={3} {...form.register("notes")} />
            </Field>
          </FieldGroup>
          {errors.root?.message ? (
            <ResultError error={errors.root.message} />
          ) : null}
          <FormButtons
            pending={end.isPending}
            label={t("confirm")}
            onCancel={onClose}
          />
        </form>
      </DialogContent>
    </Dialog>
  );
}
