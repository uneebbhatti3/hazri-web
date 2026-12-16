"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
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

import {
  useCreateSection,
  useFormOptions,
  useUpdateSection,
} from "../../hooks/use-class-mutations";
import {
  NO_TEACHER,
  sectionSchema,
  type SectionInput,
} from "../../schemas/class.schema";
import { errorKey } from "../../lib/errors";
import { useClassesActions, type DialogAction } from "../actions-provider";

import { ErrorSummary, FormButtons, type DialogProps } from "./dialog-parts";
import { TeacherPicker } from "./teacher-picker";

type Props = DialogProps<
  Extract<DialogAction, { type: "addSection" | "editSection" }>
>;

/** Add or edit a section. Picking a teacher who already leads another section asks for a reassign. */
export function SectionDialog({ action, onClose, finalFocus }: Props) {
  const t = useTranslations("Classes");
  const { announce } = useClassesActions();
  const editing = action.type === "editSection" ? action.section : null;
  const options = useFormOptions(true);
  const create = useCreateSection();
  const update = useUpdateSection(editing?.id ?? "");
  const mutation = editing ? update : create;

  const form = useForm<SectionInput>({
    resolver: zodResolver(sectionSchema),
    defaultValues: {
      classId:
        editing?.classId ??
        (action.type === "addSection" ? action.classId : "") ??
        "",
      name: editing?.name ?? "",
      room: editing?.room ?? "",
      capacity: editing?.capacity ?? 70,
      teacherId: editing?.teacherId ?? NO_TEACHER,
    },
  });
  const { errors, isSubmitted } = form.formState;
  const [capacity, teacherId] = useWatch({
    control: form.control,
    name: ["capacity", "teacherId"],
  });
  const strength = editing?.strength ?? 0;
  const busyWith = options.data?.teachers.find(
    (x) => x.id === teacherId,
  )?.sectionLabel;
  const needsReassign = Boolean(busyWith && busyWith !== editing?.label);
  const classItems = (options.data?.classes ?? []).map((c) => ({
    value: c.id,
    label: c.name,
  }));

  const submit = form.handleSubmit(async (input) => {
    const result = await mutation.mutateAsync({
      input,
      reassign: needsReassign,
    });
    if (result.ok) {
      announce(t(editing ? "dialog.section.saved" : "dialog.section.created"));
      return onClose();
    }
    if (result.error === "duplicate")
      form.setError("name", { message: "duplicate" });
    else form.setError("root", { message: result.error });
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
            {t(
              editing ? "dialog.section.editTitle" : "dialog.section.addTitle",
            )}
          </DialogTitle>
          <DialogDescription>
            {t("dialog.section.description")}
          </DialogDescription>
        </DialogHeader>
        <form noValidate onSubmit={submit} className="grid gap-4">
          <FieldGroup>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={Boolean(errors.classId)}>
                <FieldLabel htmlFor="section-class">
                  {t("dialog.section.class")}
                </FieldLabel>
                <Controller
                  control={form.control}
                  name="classId"
                  render={({ field }) => (
                    <Select
                      items={classItems}
                      value={field.value || null}
                      disabled={Boolean(editing)}
                      onValueChange={(v) => v && field.onChange(v)}
                    >
                      <SelectTrigger id="section-class" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {classItems.map((c) => (
                          <SelectItem key={c.value} value={c.value}>
                            {c.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.classId?.message ? (
                  <FieldError>
                    {t(`errors.${errorKey(errors.classId.message)}`)}
                  </FieldError>
                ) : null}
              </Field>
              <Field data-invalid={Boolean(errors.name)}>
                <FieldLabel htmlFor="section-name">
                  {t("dialog.section.name")}
                </FieldLabel>
                <Input
                  id="section-name"
                  aria-invalid={Boolean(errors.name)}
                  {...form.register("name")}
                />
                {errors.name?.message ? (
                  <FieldError>
                    {t(`errors.${errorKey(errors.name.message)}`)}
                  </FieldError>
                ) : null}
              </Field>
              <Field data-invalid={Boolean(errors.room)}>
                <FieldLabel htmlFor="section-room">
                  {t("dialog.section.room")}
                </FieldLabel>
                <Input
                  id="section-room"
                  aria-invalid={Boolean(errors.room)}
                  {...form.register("room")}
                />
                {errors.room?.message ? (
                  <FieldError>
                    {t(`errors.${errorKey(errors.room.message)}`)}
                  </FieldError>
                ) : null}
              </Field>
              <Field data-invalid={Boolean(errors.capacity)}>
                <FieldLabel htmlFor="section-capacity">
                  {t("dialog.section.capacity")}
                </FieldLabel>
                <Input
                  id="section-capacity"
                  type="number"
                  inputMode="numeric"
                  aria-invalid={Boolean(errors.capacity)}
                  {...form.register("capacity", { valueAsNumber: true })}
                />
                {errors.capacity?.message ? (
                  <FieldError>
                    {t(`errors.${errorKey(errors.capacity.message)}`)}
                  </FieldError>
                ) : null}
              </Field>
            </div>
            {strength > capacity ? (
              <p className="text-warning flex items-start gap-2 text-sm">
                <TriangleAlert
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0"
                />
                {t("dialog.section.overCapacity", { count: strength })}
              </p>
            ) : null}
            <Field>
              <FieldLabel>{t("dialog.section.teacher")}</FieldLabel>
              <Controller
                control={form.control}
                name="teacherId"
                render={({ field }) => (
                  <TeacherPicker
                    value={field.value}
                    onChange={field.onChange}
                    label={t("dialog.section.teacher")}
                  />
                )}
              />
              {needsReassign ? (
                <p
                  role="status"
                  className="text-warning flex items-start gap-2 text-sm"
                >
                  <TriangleAlert
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0"
                  />
                  {t("dialog.teacherBusy", { section: busyWith ?? "" })}
                </p>
              ) : null}
            </Field>
          </FieldGroup>
          <ErrorSummary messages={summary} />
          <FormButtons
            pending={mutation.isPending}
            label={needsReassign ? t("dialog.reassign") : t("dialog.save")}
            onCancel={onClose}
          />
        </form>
      </DialogContent>
    </Dialog>
  );
}
