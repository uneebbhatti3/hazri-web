"use client";

import { CircleAlert, CircleCheck } from "lucide-react";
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
import { useRouter } from "@/i18n/navigation";
import {
  REASON_MIN,
  type Exam,
  type ExamsResult,
  type Paper,
} from "@/lib/mock/exams-shared";

import {
  useAddPaper,
  useDeleteExam,
  usePublish,
  usePublishCheck,
  useRemovePaper,
  useSaveRemark,
  useUnpublish,
  useUpdatePaper,
} from "../hooks/use-exams";
import { paperSchema } from "../schemas/exams.schema";

import { DateField } from "./date-field";
import { useErrorText, useExamsActions } from "./exams-actions";
import { Picker, useNumbers } from "./shared";

type Failure = Extract<ExamsResult<unknown>, { ok: false }>;

export function Submit({
  pending,
  label,
  destructive,
}: {
  pending: boolean;
  label: string;
  destructive?: boolean;
}) {
  const t = useTranslations("Exams.dialog");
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

function ReasonField({
  value,
  onChange,
  invalid,
}: {
  value: string;
  onChange: (v: string) => void;
  invalid: boolean;
}) {
  const t = useTranslations("Exams.dialog");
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

/** What publishing needs, shown before the confirm. Nothing is sent to anyone when an exam is published. */
export function PublishDialog({
  exam,
  onClose,
}: {
  exam: Exam;
  onClose: () => void;
}) {
  const t = useTranslations("Exams.publish");
  const errorText = useErrorText();
  const { announce } = useExamsActions();
  const { n } = useNumbers();
  const check = usePublishCheck(exam.id, true);
  const publish = usePublish();
  const [error, setError] = useState<string | null>(null);
  const c = check.data?.ok ? check.data.value : null;

  async function confirm() {
    setError(null);
    const result = await publish.mutateAsync(exam.id);
    if (result.ok) {
      announce(t("done", { name: exam.name }));
      return onClose();
    }
    setError(errorText(result.code, result.count));
  }

  const items = c
    ? [
        {
          ok: c.marks.ok,
          text: c.marks.ok
            ? t("marksOk")
            : t("marksMissing", { count: n(c.marks.missing) }),
        },
        {
          ok: c.valid.ok,
          text: c.valid.ok
            ? t("validOk")
            : t("validBad", { count: n(c.valid.invalid) }),
        },
        {
          ok: c.grading.ok,
          text: c.grading.ok ? t("gradingOk") : t("gradingMissing"),
        },
      ]
    : [];

  return (
    <AlertDialog open onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("title", { name: exam.name })}</AlertDialogTitle>
          <AlertDialogDescription>{t("body")}</AlertDialogDescription>
        </AlertDialogHeader>
        <ul className="grid gap-2 text-sm" aria-label={t("checklist")}>
          {check.isPending ? (
            <li className="text-muted-foreground flex items-center gap-2">
              <Spinner aria-hidden="true" />
              {t("checking")}
            </li>
          ) : null}
          {items.map((i) => (
            <li key={i.text} className="flex items-start gap-2">
              {i.ok ? (
                <CircleCheck
                  aria-hidden="true"
                  className="text-success mt-0.5 size-4 shrink-0"
                />
              ) : (
                <CircleAlert
                  aria-hidden="true"
                  className="text-danger mt-0.5 size-4 shrink-0"
                />
              )}
              <span>
                <span className="sr-only">
                  {i.ok ? t("pass") : t("fail")}:{" "}
                </span>
                {i.text}
              </span>
            </li>
          ))}
        </ul>
        {error ? (
          <p role="alert" className="text-danger text-sm">
            {error}
          </p>
        ) : null}
        <AlertDialogFooter>
          <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
          <Button
            disabled={!c?.ok || publish.isPending}
            onClick={() => void confirm()}
          >
            {publish.isPending ? (
              <>
                <Spinner aria-hidden="true" />
                {t("publishing")}
              </>
            ) : (
              t("confirm")
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** Owner only. The reason goes into the audit trail. */
export function UnpublishDialog({
  exam,
  onClose,
}: {
  exam: Exam;
  onClose: () => void;
}) {
  const t = useTranslations("Exams.unpublish");
  const errorText = useErrorText();
  const { announce } = useExamsActions();
  const unpublish = useUnpublish();
  const [reason, setReason] = useState("");
  const [tried, setTried] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const short = reason.trim().length < REASON_MIN;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setTried(true);
    if (short) return;
    setError(null);
    const result = await unpublish.mutateAsync({
      id: exam.id,
      reason: reason.trim(),
    });
    if (result.ok) {
      announce(t("done", { name: exam.name }));
      return onClose();
    }
    setError(errorText(result.code, result.count));
  }

  return (
    <AlertDialog open onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        <form onSubmit={submit} className="grid gap-4">
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("title", { name: exam.name })}
            </AlertDialogTitle>
            <AlertDialogDescription>{t("body")}</AlertDialogDescription>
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
            <Submit
              pending={unpublish.isPending}
              label={t("confirm")}
              destructive
            />
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** An exam with no marks can be deleted. After that its results stay. */
export function DeleteDialog({
  exam,
  leave,
  onClose,
}: {
  exam: Exam;
  /** Go back to the list once it is gone (the exam's own page would be empty). */
  leave: boolean;
  onClose: () => void;
}) {
  const t = useTranslations("Exams.delete");
  const errorText = useErrorText();
  const { announce } = useExamsActions();
  const router = useRouter();
  const del = useDeleteExam();
  const [error, setError] = useState<string | null>(null);

  async function confirm() {
    setError(null);
    const result = await del.mutateAsync(exam.id);
    if (result.ok) {
      announce(t("done", { name: exam.name }));
      onClose();
      if (leave) router.replace("/exams");
      return;
    }
    setError(errorText(result.code, result.count));
  }

  return (
    <AlertDialog open onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("title", { name: exam.name })}</AlertDialogTitle>
          <AlertDialogDescription>{t("body")}</AlertDialogDescription>
        </AlertDialogHeader>
        {error ? (
          <p role="alert" className="text-danger text-sm">
            {error}
          </p>
        ) : null}
        <AlertDialogFooter>
          <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={del.isPending}
            onClick={() => void confirm()}
          >
            {del.isPending ? (
              <>
                <Spinner aria-hidden="true" />
                {t("deleting")}
              </>
            ) : (
              t("confirm")
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** The class teacher's remark for one student. */
export function RemarkDialog({
  examId,
  pupilId,
  name,
  text,
  onClose,
}: {
  examId: string;
  pupilId: string;
  name: string;
  text: string;
  onClose: () => void;
}) {
  const t = useTranslations("Exams.remark");
  const errorText = useErrorText();
  const { announce } = useExamsActions();
  const save = useSaveRemark();
  const id = useId();
  const [value, setValue] = useState(text);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const result = await save.mutateAsync({ examId, pupilId, text: value });
    if (result.ok) {
      announce(t("done", { name }));
      return onClose();
    }
    setError(errorText(result.code, result.count));
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <form onSubmit={submit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>{t("title", { name })}</DialogTitle>
            <DialogDescription>{t("body")}</DialogDescription>
          </DialogHeader>
          <Field>
            <FieldLabel htmlFor={id}>{t("label")}</FieldLabel>
            <Textarea
              id={id}
              rows={4}
              maxLength={300}
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
          </Field>
          {error ? (
            <p role="alert" className="text-danger text-sm">
              {error}
            </p>
          ) : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              {t("cancel")}
            </Button>
            <Submit pending={save.isPending} label={t("save")} />
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const num = (v: string) => (v.trim() === "" ? NaN : Number(v));

/** Add or edit one paper. A paper can also be removed from here. */
export function PaperDialog({
  exam,
  grade,
  subjects,
  paper,
  onClose,
}: {
  exam: Exam;
  grade: number;
  subjects: string[];
  paper?: Paper;
  onClose: () => void;
}) {
  const t = useTranslations("Exams.paper");
  const te = useTranslations("Exams.errors");
  const errorText = useErrorText();
  const { announce } = useExamsActions();
  const add = useAddPaper();
  const update = useUpdatePaper();
  const remove = useRemovePaper();
  const ids = {
    subject: useId(),
    start: useId(),
    duration: useId(),
    total: useId(),
    pass: useId(),
  };
  const [form, setForm] = useState({
    subject: paper?.subject ?? subjects[0] ?? "",
    date: paper?.date ?? exam.startDate,
    start: paper?.start ?? "09:00",
    durationMin: String(paper?.durationMin ?? 90),
    totalMarks: String(paper?.totalMarks ?? 100),
    passMarks: String(paper?.passMarks ?? 40),
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const pending = add.isPending || update.isPending || remove.isPending;
  const set = (k: keyof typeof form) => (v: string) =>
    setForm((f) => ({ ...f, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const parsed = paperSchema.safeParse({
      grade,
      subject: form.subject,
      date: form.date,
      start: form.start,
      durationMin: num(form.durationMin),
      totalMarks: num(form.totalMarks),
      passMarks: num(form.passMarks),
    });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues)
        next[String(issue.path[0])] ??= issue.message;
      return setErrors(next);
    }
    setErrors({});
    const result = paper
      ? await update.mutateAsync({
          examId: exam.id,
          paperId: paper.id,
          input: parsed.data,
        })
      : await add.mutateAsync({ examId: exam.id, input: parsed.data });
    if (result.ok) {
      announce(t("saved", { subject: form.subject }));
      return onClose();
    }
    setError(describe(result));
  }

  const describe = (r: Failure) => errorText(r.code, r.count);

  async function drop() {
    if (!paper) return;
    setError(null);
    const result = await remove.mutateAsync({
      examId: exam.id,
      paperId: paper.id,
    });
    if (result.ok) {
      announce(t("removed", { subject: paper.subject }));
      return onClose();
    }
    setError(describe(result));
  }

  const fieldError = (k: string) =>
    errors[k] ? <FieldError>{te(errors[k] as never)}</FieldError> : null;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <form onSubmit={submit} className="grid gap-4" noValidate>
          <DialogHeader>
            <DialogTitle>
              {paper
                ? t("editTitle", { subject: paper.subject, grade })
                : t("addTitle", { grade })}
            </DialogTitle>
            <DialogDescription>{exam.name}</DialogDescription>
          </DialogHeader>
          <Field>
            <FieldLabel htmlFor={ids.subject}>{t("subject")}</FieldLabel>
            <Picker
              label={t("subject")}
              items={subjects.map((s) => ({ value: s, label: s }))}
              value={form.subject}
              onChange={set("subject")}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field data-invalid={Boolean(errors.date)}>
              <FieldLabel>{t("date")}</FieldLabel>
              <DateField
                label={t("date")}
                value={form.date}
                onChange={set("date")}
                invalid={Boolean(errors.date)}
              />
              {fieldError("date")}
            </Field>
            <Field data-invalid={Boolean(errors.start)}>
              <FieldLabel htmlFor={ids.start}>{t("start")}</FieldLabel>
              <Input
                id={ids.start}
                value={form.start}
                inputMode="numeric"
                placeholder="09:00"
                aria-invalid={Boolean(errors.start)}
                onChange={(e) => set("start")(e.target.value)}
              />
              {fieldError("start")}
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {(
              [
                ["durationMin", ids.duration, "duration"],
                ["totalMarks", ids.total, "total"],
                ["passMarks", ids.pass, "pass"],
              ] as const
            ).map(([key, id, label]) => (
              <Field key={key} data-invalid={Boolean(errors[key])}>
                <FieldLabel htmlFor={id}>{t(label)}</FieldLabel>
                <Input
                  id={id}
                  value={form[key]}
                  inputMode="numeric"
                  aria-invalid={Boolean(errors[key])}
                  onChange={(e) => set(key)(e.target.value)}
                />
                {fieldError(key)}
              </Field>
            ))}
          </div>
          {error ? (
            <p role="alert" className="text-danger text-sm">
              {error}
            </p>
          ) : null}
          <DialogFooter>
            {paper ? (
              <Button
                type="button"
                variant="outline"
                className="me-auto"
                disabled={pending}
                onClick={() => void drop()}
              >
                {t("remove")}
              </Button>
            ) : null}
            <Button type="button" variant="outline" onClick={onClose}>
              {t("cancel")}
            </Button>
            <Submit pending={pending} label={t("save")} />
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
