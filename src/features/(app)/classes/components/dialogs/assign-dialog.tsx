"use client";

import { TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FieldError } from "@/components/ui/field";

import {
  useAssignTeacher,
  useFormOptions,
} from "../../hooks/use-class-mutations";
import { NO_TEACHER } from "../../schemas/class.schema";
import { errorKey } from "../../lib/errors";
import { useClassesActions, type DialogAction } from "../actions-provider";

import { FormButtons, type DialogProps } from "./dialog-parts";
import { TeacherPicker } from "./teacher-picker";

type Props = DialogProps<Extract<DialogAction, { type: "assign" }>>;

/** Pick the class teacher of one section. */
export function AssignDialog({ action, onClose, finalFocus }: Props) {
  const t = useTranslations("Classes");
  const { announce } = useClassesActions();
  const section = action.section;
  const [teacherId, setTeacherId] = useState(section.teacherId ?? NO_TEACHER);
  const [error, setError] = useState<string | null>(null);
  const options = useFormOptions(true);
  const assign = useAssignTeacher();
  const busyWith = options.data?.teachers.find(
    (x) => x.id === teacherId,
  )?.sectionLabel;
  const needsReassign = Boolean(busyWith && busyWith !== section.label);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const result = await assign.mutateAsync({
      id: section.id,
      teacherId,
      reassign: needsReassign,
    });
    if (result.ok) {
      announce(t("dialog.assign.saved"));
      return onClose();
    }
    setError(result.error);
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent finalFocus={finalFocus}>
        <DialogHeader>
          <DialogTitle>{t("dialog.assign.title")}</DialogTitle>
          <DialogDescription>
            {t("dialog.assign.description", { section: section.label })}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4">
          <TeacherPicker
            value={teacherId}
            onChange={setTeacherId}
            label={t("dialog.section.teacher")}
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
          {error ? (
            <FieldError>{t(`errors.${errorKey(error)}`)}</FieldError>
          ) : null}
          <FormButtons
            pending={assign.isPending}
            label={needsReassign ? t("dialog.reassign") : t("dialog.save")}
            onCancel={onClose}
          />
        </form>
      </DialogContent>
    </Dialog>
  );
}
