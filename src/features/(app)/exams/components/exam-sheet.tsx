"use client";

import { useTranslations } from "next-intl";
import { useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useRouter } from "@/i18n/navigation";
import {
  EXAM_TYPES,
  GRADES,
  MAX_NAME,
  type Exam,
  type ExamType,
  type Term,
} from "@/lib/mock/exams-shared";

import { useCreateExam, useUpdateExam } from "../hooks/use-exams";
import { examSchema } from "../schemas/exams.schema";

import { DateField } from "./date-field";
import { useErrorText, useExamsActions } from "./exams-actions";
import { Submit } from "./dialogs";
import { Picker, useNumbers } from "./shared";

/** Create or edit an exam. Loaded on first use. */
export default function ExamSheet({
  exam,
  onClose,
}: {
  exam?: Exam;
  onClose: () => void;
}) {
  const t = useTranslations("Exams.form");
  const te = useTranslations("Exams.errors");
  const tt = useTranslations("Exams.types");
  const errorText = useErrorText();
  const { announce } = useExamsActions();
  const { n } = useNumbers();
  const router = useRouter();
  const create = useCreateExam();
  const update = useUpdateExam();
  const nameId = useId();
  const [form, setForm] = useState({
    name: exam?.name ?? "",
    type: (exam?.type ?? "monthly") as ExamType,
    term: String(exam?.term ?? 2),
    grades: exam?.grades ?? ([] as number[]),
    startDate: exam?.startDate ?? "",
    endDate: exam?.endDate ?? "",
    autoFill: !exam,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const pending = create.isPending || update.isPending;
  const toggle = (g: number) =>
    setForm((f) => ({
      ...f,
      grades: f.grades.includes(g)
        ? f.grades.filter((x) => x !== g)
        : [...f.grades, g].sort((a, b) => a - b),
    }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const parsed = examSchema.safeParse({
      ...form,
      term: Number(form.term),
    });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues)
        next[String(issue.path[0])] ??= issue.message;
      return setErrors(next);
    }
    setErrors({});
    const result = exam
      ? await update.mutateAsync({ id: exam.id, input: parsed.data })
      : await create.mutateAsync(parsed.data);
    if (result.ok) {
      announce(
        exam
          ? t("updated", { name: result.value.name })
          : t("created", { name: result.value.name }),
      );
      onClose();
      if (!exam) router.push(`/exams/${result.value.id}`);
      return;
    }
    if (result.field && result.field in form)
      return setErrors({ [result.field]: result.code });
    setError(errorText(result.code, result.count));
  }

  const err = (k: string) =>
    errors[k] ? <FieldError>{te(errors[k] as never)}</FieldError> : null;

  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-md">
        <form onSubmit={submit} className="grid gap-4 p-4" noValidate>
          <SheetHeader className="p-0">
            <SheetTitle>{exam ? t("editTitle") : t("createTitle")}</SheetTitle>
            <SheetDescription>{t("description")}</SheetDescription>
          </SheetHeader>
          <Field data-invalid={Boolean(errors.name)}>
            <FieldLabel htmlFor={nameId}>{t("name")}</FieldLabel>
            <Input
              id={nameId}
              value={form.name}
              maxLength={MAX_NAME}
              aria-invalid={Boolean(errors.name)}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            {err("name")}
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel>{t("type")}</FieldLabel>
              <Picker
                label={t("type")}
                items={EXAM_TYPES.map((v) => ({ value: v, label: tt(v) }))}
                value={form.type}
                onChange={(v) => setForm({ ...form, type: v as ExamType })}
              />
            </Field>
            <Field>
              <FieldLabel>{t("term")}</FieldLabel>
              <Picker
                label={t("term")}
                items={([1, 2] as Term[]).map((v) => ({
                  value: String(v),
                  label: t("termOption", { term: n(v) }),
                }))}
                value={form.term}
                onChange={(v) => setForm({ ...form, term: v })}
              />
            </Field>
          </div>
          <FieldSet data-invalid={Boolean(errors.grades)}>
            <FieldLegend variant="label">{t("classes")}</FieldLegend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {GRADES.map((g) => (
                <Field key={g} orientation="horizontal">
                  <Checkbox
                    id={`${nameId}-g${g}`}
                    checked={form.grades.includes(g)}
                    onCheckedChange={() => toggle(g)}
                  />
                  <FieldLabel htmlFor={`${nameId}-g${g}`}>
                    {t("classOption", { grade: n(g) })}
                  </FieldLabel>
                </Field>
              ))}
            </div>
            {err("grades")}
          </FieldSet>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field data-invalid={Boolean(errors.startDate)}>
              <FieldLabel>{t("start")}</FieldLabel>
              <DateField
                label={t("start")}
                value={form.startDate}
                invalid={Boolean(errors.startDate)}
                onChange={(v) =>
                  setForm((f) => ({
                    ...f,
                    startDate: v,
                    endDate: f.endDate && f.endDate < v ? v : f.endDate,
                  }))
                }
              />
              {err("startDate")}
            </Field>
            <Field data-invalid={Boolean(errors.endDate)}>
              <FieldLabel>{t("end")}</FieldLabel>
              <DateField
                label={t("end")}
                value={form.endDate}
                invalid={Boolean(errors.endDate)}
                disabled={(d) => Boolean(form.startDate) && d < form.startDate}
                onChange={(v) => setForm({ ...form, endDate: v })}
              />
              {err("endDate")}
            </Field>
          </div>
          {!exam ? (
            <Field orientation="horizontal">
              <Checkbox
                id={`${nameId}-fill`}
                checked={form.autoFill}
                onCheckedChange={(c) =>
                  setForm({ ...form, autoFill: c === true })
                }
              />
              <div className="grid gap-1">
                <FieldLabel htmlFor={`${nameId}-fill`}>
                  {t("autoFill")}
                </FieldLabel>
                <FieldDescription>{t("autoFillHelp")}</FieldDescription>
              </div>
            </Field>
          ) : null}
          {error ? (
            <p role="alert" className="text-danger text-sm">
              {error}
            </p>
          ) : null}
          <SheetFooter className="p-0">
            <Submit pending={pending} label={exam ? t("save") : t("create")} />
            <Button type="button" variant="outline" onClick={onClose}>
              {t("cancel")}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
