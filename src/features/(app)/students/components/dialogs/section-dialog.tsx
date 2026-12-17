"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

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

import {
  useChangeSection,
  useNextRoll,
  useSectionOptions,
} from "../../hooks/use-students";
import { errorKey } from "../../lib/errors";
import { sectionSchema, type SectionInput } from "../../schemas/student.schema";
import { useStudentsActions, type DialogAction } from "../actions-provider";

import { FormButtons, ResultError, type DialogProps } from "./dialog-parts";

type Props = DialogProps<Extract<DialogAction, { type: "section" }>>;

/** Move a student to another section. The move takes effect today. */
export function SectionDialog({ action, onClose, finalFocus }: Props) {
  const t = useTranslations("Students.dialog.section");
  const te = useTranslations("Students.errors");
  const { announce } = useStudentsActions();
  const { row } = action;
  const options = useSectionOptions();
  const change = useChangeSection(row.id);
  const form = useForm<SectionInput>({
    resolver: zodResolver(sectionSchema),
    defaultValues: { sectionId: "", roll: "" },
  });
  const sectionId = useWatch({ control: form.control, name: "sectionId" });
  const next = useNextRoll(sectionId);
  const chosen = options.data?.find((s) => s.id === sectionId);
  const { errors } = form.formState;

  // Suggest the next free roll number when a section is picked.
  useEffect(() => {
    if (next.data) form.setValue("roll", next.data);
  }, [next.data, form]);

  const items = (options.data ?? [])
    .filter((s) => s.id !== row.sectionId)
    .map((s) => ({
      value: s.id,
      label: `${s.label} · ${s.seatsLeft > 0 ? t("seatsLeft", { count: s.seatsLeft }) : t("overBy", { count: -s.seatsLeft })}`,
    }));

  const submit = form.handleSubmit(async (input) => {
    const result = await change.mutateAsync(input);
    if (result.ok) {
      announce(t("saved"));
      return onClose();
    }
    if (result.error === "rollTaken")
      form.setError("roll", { message: "rollTaken" });
    else form.setError("root", { message: result.error });
  });

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent finalFocus={finalFocus}>
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>
            {t("description", { name: row.name, from: row.sectionLabel })}
          </DialogDescription>
        </DialogHeader>
        {options.isPending ? (
          <div className="grid gap-3">
            <Skeleton className="h-9" />
            <Skeleton className="h-9" />
          </div>
        ) : (
          <form noValidate onSubmit={submit} className="grid gap-4">
            <FieldGroup>
              <Field data-invalid={Boolean(errors.sectionId)}>
                <FieldLabel htmlFor="move-section">{t("section")}</FieldLabel>
                <Controller
                  control={form.control}
                  name="sectionId"
                  render={({ field }) => (
                    <Select
                      items={items}
                      value={field.value || null}
                      onValueChange={(v) => v && field.onChange(v)}
                    >
                      <SelectTrigger id="move-section" className="w-full">
                        <SelectValue placeholder={t("choose")} />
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
                {errors.sectionId?.message ? (
                  <FieldError>
                    {te(errorKey(errors.sectionId.message))}
                  </FieldError>
                ) : null}
              </Field>
              {chosen && chosen.seatsLeft <= 0 ? (
                <p
                  role="status"
                  className="text-warning flex items-start gap-2 text-sm"
                >
                  <TriangleAlert
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0"
                  />
                  {t("overCapacity")}
                </p>
              ) : null}
              <Field data-invalid={Boolean(errors.roll)}>
                <FieldLabel htmlFor="move-roll">{t("roll")}</FieldLabel>
                <Input
                  id="move-roll"
                  inputMode="numeric"
                  aria-invalid={Boolean(errors.roll)}
                  {...form.register("roll")}
                />
                {errors.roll?.message ? (
                  <FieldError>{te(errorKey(errors.roll.message))}</FieldError>
                ) : null}
              </Field>
            </FieldGroup>
            <p className="text-muted-foreground text-sm">{t("today")}</p>
            {errors.root?.message ? (
              <ResultError error={errors.root.message} />
            ) : null}
            <FormButtons
              pending={change.isPending}
              label={t("save")}
              onCancel={onClose}
            />
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
