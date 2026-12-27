"use client";

import { TriangleAlert } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

import { useEditSlot, useSlotOptions } from "../../hooks/use-timetable";
import { formatDay } from "../../lib/format";
import { useTimetableActions, type DialogAction } from "../actions-provider";

import { FormButtons, ResultError, type DialogProps } from "./dialog-parts";

type Props = DialogProps<Extract<DialogAction, { type: "slot" }>>;

const NONE = "none";

/** Change what a slot teaches and who teaches it. Day, period and section are fixed. */
export function SlotDialog({ action, onClose, finalFocus }: Props) {
  const t = useTranslations("Timetable.dialog.slot");
  const td = useTranslations("Timetable.dialog");
  const format = useFormatter();
  const { announce, open } = useTimetableActions();
  const { target } = action;
  const options = useSlotOptions(target);
  const edit = useEditSlot();
  const [subjectChoice, setSubjectChoice] = useState<string | null>(null);
  const [teacherChoice, setTeacherChoice] = useState<string | null>(null);
  const [error, setError] = useState<{ error: string; detail?: string } | null>(
    null,
  );

  const data = options.data;
  const subject =
    subjectChoice ?? data?.current?.subject ?? data?.subjects[0]?.name ?? "";
  const assigned =
    data?.subjects.find((s) => s.name === subject)?.teacherId ?? NONE;
  // A teacher you have not picked is the section's teacher for the subject, or the slot's own.
  const teacher =
    teacherChoice ??
    (subjectChoice === null && data?.current
      ? (data.current.teacherId ?? NONE)
      : assigned);
  const chosen = data?.teachers.find((x) => x.id === teacher);
  const busy = chosen?.status === "busy";

  const subjectItems = (data?.subjects ?? []).map((s) => ({
    value: s.name,
    label: s.name,
  }));
  const teacherItems = [
    { value: NONE, label: t("noTeacher") },
    ...(data?.teachers ?? []).map((x) => ({
      value: x.id,
      label: `${x.name} · ${
        x.status === "busy"
          ? t("teaching", { section: x.busyWith ?? "" })
          : x.status === "away"
            ? t("away")
            : t("free")
      }`,
    })),
  ];

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const result = await edit.mutateAsync({
      ...target,
      subject,
      teacherId: teacher === NONE ? null : teacher,
    });
    if (result.ok) {
      announce(t("saved"));
      return onClose();
    }
    setError(result);
  }

  const context = `${action.label} · ${formatDay(format, target.day, "long")} · ${t("period", { n: target.period })}`;

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent finalFocus={finalFocus}>
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>{context}</DialogDescription>
        </DialogHeader>
        {options.isPending ? (
          <div className="grid gap-3">
            <Skeleton className="h-9" />
            <Skeleton className="h-9" />
          </div>
        ) : !data ? (
          <ResultError error="notFound" />
        ) : (
          <form onSubmit={submit} className="grid gap-4">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="slot-subject">{t("subject")}</FieldLabel>
                <Select
                  items={subjectItems}
                  value={subject}
                  onValueChange={(v) => {
                    if (!v) return;
                    setSubjectChoice(v);
                    setTeacherChoice(null);
                  }}
                >
                  <SelectTrigger id="slot-subject" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {subjectItems.map((s) => (
                      <SelectItem key={s.value} value={s.value}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel htmlFor="slot-teacher">{t("teacher")}</FieldLabel>
                <Select
                  items={teacherItems}
                  value={teacher}
                  onValueChange={(v) => v && setTeacherChoice(v)}
                >
                  <SelectTrigger id="slot-teacher" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {teacherItems.map((x) => (
                      <SelectItem key={x.value} value={x.value}>
                        {x.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </FieldGroup>
            {busy ? (
              <p
                role="alert"
                className="text-danger flex items-start gap-2 text-sm"
              >
                <TriangleAlert
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0"
                />
                {t("busy", { section: chosen?.busyWith ?? "" })}
              </p>
            ) : null}
            {error ? <ResultError {...error} /> : null}
            <div className="flex flex-wrap items-center justify-between gap-2">
              {data.current ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    open(
                      { type: "confirmClear", target, label: context },
                      finalFocus(),
                    )
                  }
                >
                  {t("clear")}
                </Button>
              ) : (
                <span />
              )}
              <FormButtons
                pending={edit.isPending}
                disabled={busy}
                label={td("save")}
                onCancel={onClose}
              />
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
