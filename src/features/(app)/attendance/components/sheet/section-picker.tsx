"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

import { useSections } from "../../hooks/use-attendance";
import { useAttendanceActions, type DialogAction } from "../actions-provider";

import type { DialogProps } from "./parts";

type Props = DialogProps<Extract<DialogAction, { type: "pick" }>>;

/** Choose a section, then open its marking sheet. */
export function SectionPicker({ action, onClose, finalFocus }: Props) {
  const t = useTranslations("Attendance.dialog.pick");
  const ts = useTranslations("Attendance.sections.status");
  const { open } = useAttendanceActions();
  const sections = useSections(action.date);
  const [id, setId] = useState<string | null>(null);
  const items = (sections.data ?? []).map((s) => ({
    value: s.id,
    label: `${s.label}${s.status === "notMarked" ? ` · ${ts("notMarked")}` : ""}`,
  }));

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent finalFocus={finalFocus}>
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>
        {sections.isPending ? (
          <Skeleton className="h-9" />
        ) : (
          <Field>
            <FieldLabel htmlFor="pick-section">{t("section")}</FieldLabel>
            <Select items={items} value={id} onValueChange={(v) => setId(v)}>
              <SelectTrigger id="pick-section" className="w-full">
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
          </Field>
        )}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            {t("cancel")}
          </Button>
          <Button
            disabled={!id}
            onClick={() =>
              id &&
              open(
                { type: "mark", sectionId: id, date: action.date },
                finalFocus(),
              )
            }
          >
            {t("open")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
