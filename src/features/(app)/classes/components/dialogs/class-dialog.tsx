"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { Controller, useForm, useWatch } from "react-hook-form";

import { Checkbox } from "@/components/ui/checkbox";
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
import { WINGS } from "@/lib/mock/classes-shared";

import {
  useCreateClass,
  useUpdateClass,
} from "../../hooks/use-class-mutations";
import { classSchema, type ClassInput } from "../../schemas/class.schema";
import { errorKey } from "../../lib/errors";
import { useClassesActions, type DialogAction } from "../actions-provider";

import { ErrorSummary, FormButtons, type DialogProps } from "./dialog-parts";

type Props = DialogProps<
  Extract<DialogAction, { type: "addClass" | "editClass" }>
>;

/** Add or edit a class. Adding can also create its first sections in the same step. */
export function ClassDialog({ action, onClose, finalFocus }: Props) {
  const t = useTranslations("Classes");
  const { announce } = useClassesActions();
  const editing = action.type === "editClass" ? action.cls : null;
  const create = useCreateClass();
  const update = useUpdateClass(editing?.id ?? "");
  const mutation = editing ? update : create;

  const form = useForm<ClassInput>({
    resolver: zodResolver(classSchema),
    defaultValues: {
      name: editing?.name ?? "",
      wing: editing?.wing ?? "primary",
      order: editing?.order ?? 1,
      createSections: false,
      sectionCount: 2,
      sectionCapacity: 70,
    },
  });
  const { errors, isSubmitted } = form.formState;
  const createSections = useWatch({
    control: form.control,
    name: "createSections",
  });
  const wingItems = WINGS.map((w) => ({ value: w, label: t(`wings.${w}`) }));

  const submit = form.handleSubmit(async (input) => {
    const result = await mutation.mutateAsync(input);
    if (result.ok) {
      announce(t(editing ? "dialog.class.saved" : "dialog.class.created"));
      return onClose();
    }
    if (result.error === "duplicate") {
      form.setError("name", { message: "duplicate" });
    } else {
      form.setError("root", { message: result.error });
    }
  });
  const summary = isSubmitted
    ? [...Object.values(errors).map((e) => e?.message), errors.root?.message]
        .filter((m): m is string => Boolean(m))
        .map((m) => t(`errors.${errorKey(m)}`))
    : [];

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent finalFocus={finalFocus}>
        <DialogHeader>
          <DialogTitle>
            {t(editing ? "dialog.class.editTitle" : "dialog.class.addTitle")}
          </DialogTitle>
          <DialogDescription>{t("dialog.class.description")}</DialogDescription>
        </DialogHeader>
        <form noValidate onSubmit={submit} className="grid gap-4">
          <FieldGroup>
            <Field data-invalid={Boolean(errors.name)}>
              <FieldLabel htmlFor="class-name">
                {t("dialog.class.name")}
              </FieldLabel>
              <Input
                id="class-name"
                autoFocus
                aria-invalid={Boolean(errors.name)}
                {...form.register("name")}
              />
              {errors.name?.message ? (
                <FieldError>
                  {t(`errors.${errorKey(errors.name.message)}`)}
                </FieldError>
              ) : null}
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="class-wing">
                  {t("dialog.class.wing")}
                </FieldLabel>
                <Controller
                  control={form.control}
                  name="wing"
                  render={({ field }) => (
                    <Select
                      items={wingItems}
                      value={field.value}
                      onValueChange={(v) => v && field.onChange(v)}
                    >
                      <SelectTrigger id="class-wing" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {wingItems.map((w) => (
                          <SelectItem key={w.value} value={w.value}>
                            {w.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>
              <Field data-invalid={Boolean(errors.order)}>
                <FieldLabel htmlFor="class-order">
                  {t("dialog.class.order")}
                </FieldLabel>
                <Input
                  id="class-order"
                  type="number"
                  inputMode="numeric"
                  aria-invalid={Boolean(errors.order)}
                  {...form.register("order", { valueAsNumber: true })}
                />
                {errors.order?.message ? (
                  <FieldError>
                    {t(`errors.${errorKey(errors.order.message)}`)}
                  </FieldError>
                ) : null}
              </Field>
            </div>
            {editing ? null : (
              <>
                <Field orientation="horizontal">
                  <Controller
                    control={form.control}
                    name="createSections"
                    render={({ field }) => (
                      <Checkbox
                        id="class-create-sections"
                        checked={field.value}
                        onCheckedChange={(v) => field.onChange(v === true)}
                      />
                    )}
                  />
                  <FieldLabel htmlFor="class-create-sections">
                    {t("dialog.class.createSections")}
                  </FieldLabel>
                </Field>
                {createSections ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field data-invalid={Boolean(errors.sectionCount)}>
                      <FieldLabel htmlFor="class-section-count">
                        {t("dialog.class.sectionCount")}
                      </FieldLabel>
                      <Input
                        id="class-section-count"
                        type="number"
                        inputMode="numeric"
                        aria-invalid={Boolean(errors.sectionCount)}
                        {...form.register("sectionCount", {
                          valueAsNumber: true,
                        })}
                      />
                      {errors.sectionCount?.message ? (
                        <FieldError>
                          {t(`errors.${errorKey(errors.sectionCount.message)}`)}
                        </FieldError>
                      ) : null}
                    </Field>
                    <Field data-invalid={Boolean(errors.sectionCapacity)}>
                      <FieldLabel htmlFor="class-section-capacity">
                        {t("dialog.class.sectionCapacity")}
                      </FieldLabel>
                      <Input
                        id="class-section-capacity"
                        type="number"
                        inputMode="numeric"
                        aria-invalid={Boolean(errors.sectionCapacity)}
                        {...form.register("sectionCapacity", {
                          valueAsNumber: true,
                        })}
                      />
                      {errors.sectionCapacity?.message ? (
                        <FieldError>
                          {t(
                            `errors.${errorKey(errors.sectionCapacity.message)}`,
                          )}
                        </FieldError>
                      ) : null}
                    </Field>
                  </div>
                ) : null}
              </>
            )}
          </FieldGroup>
          <ErrorSummary messages={summary} />
          <FormButtons
            pending={mutation.isPending}
            label={t("dialog.save")}
            onCancel={onClose}
          />
        </form>
      </DialogContent>
    </Dialog>
  );
}
