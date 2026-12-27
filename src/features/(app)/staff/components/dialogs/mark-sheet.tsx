"use client";

import { useDirection } from "@base-ui/react/direction-provider";
import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import {
  ATTENDANCE_STATUSES,
  type AttendanceStatus,
} from "@/lib/mock/staff-shared";

import { useMarkSheet, useSaveAttendance } from "../../hooks/use-staff";
import { useStaffActions } from "../actions-provider";

import { ResultError, type SheetProps } from "./dialog-parts";

type Row = {
  id: string;
  name: string;
  designation: string;
  status: AttendanceStatus | null;
  note: string | null;
};
type Entry = { status: AttendanceStatus | null; note: string };

/** Mark staff attendance for one date. Staff on approved leave are not listed. */
export function MarkSheet({
  date,
  onClose,
  finalFocus,
}: SheetProps & { date: string }) {
  const t = useTranslations("Staff.mark");
  const format = useFormatter();
  const side = useDirection() === "rtl" ? "left" : "right";
  const sheet = useMarkSheet(date);
  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side={side}
        finalFocus={finalFocus}
        className="w-full gap-0 overflow-y-auto data-[side=left]:w-full data-[side=right]:w-full data-[side=left]:sm:max-w-xl data-[side=right]:sm:max-w-xl"
      >
        <SheetHeader>
          <SheetTitle>{t("title")}</SheetTitle>
          <SheetDescription>
            {t("description", {
              date: format.dateTime(new Date(`${date}T12:00:00Z`), {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
                timeZone: "UTC",
              }),
            })}
          </SheetDescription>
        </SheetHeader>
        {sheet.isPending ? (
          <div className="grid gap-3 p-4">
            {Array.from({ length: 8 }, (_, i) => (
              <Skeleton key={i} className="h-10" />
            ))}
          </div>
        ) : (
          <MarkForm date={date} rows={sheet.data ?? []} onClose={onClose} />
        )}
      </SheetContent>
    </Sheet>
  );
}

function MarkForm({
  date,
  rows,
  onClose,
}: {
  date: string;
  rows: Row[];
  onClose: () => void;
}) {
  const t = useTranslations("Staff.mark");
  const ts = useTranslations("Staff.status");
  const { announce } = useStaffActions();
  const save = useSaveAttendance();
  const [state, setState] = useState<Map<string, Entry>>(
    () =>
      new Map(
        rows.map((r) => [r.id, { status: r.status, note: r.note ?? "" }]),
      ),
  );
  const [error, setError] = useState<string | null>(null);
  const set = (id: string, patch: Partial<Entry>) =>
    setState((prev) => {
      const next = new Map(prev);
      next.set(id, { ...next.get(id)!, ...patch });
      return next;
    });
  const unmarked = [...state.values()].filter((s) => s.status === null).length;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const entries = rows.flatMap((r) => {
      const s = state.get(r.id)!;
      return s.status
        ? [{ staffId: r.id, status: s.status, note: s.note.trim() || null }]
        : [];
    });
    const result = await save.mutateAsync({ date, entries });
    if (result.ok) {
      announce(t("saved", { count: entries.length }));
      return onClose();
    }
    setError(result.error);
  }

  return (
    <form onSubmit={submit} className="grid gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-muted-foreground text-sm">
          {t("unmarked", { count: unmarked })}
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            setState((prev) => {
              const next = new Map(prev);
              for (const [id, s] of prev)
                if (s.status === null)
                  next.set(id, { ...s, status: "present" });
              return next;
            })
          }
        >
          {t("allPresent")}
        </Button>
      </div>
      <ul className="grid gap-3">
        {rows.map((r) => {
          const s = state.get(r.id)!;
          return (
            <li key={r.id} className="grid gap-2 border-b pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="grid">
                  <span className="font-medium">{r.name}</span>
                  <span className="text-muted-foreground text-xs">
                    {r.designation}
                  </span>
                </span>
                <div role="group" aria-label={r.name} className="flex gap-1">
                  {ATTENDANCE_STATUSES.map((v) => (
                    <Button
                      key={v}
                      type="button"
                      size="sm"
                      variant={s.status === v ? "default" : "outline"}
                      aria-pressed={s.status === v}
                      onClick={() => set(r.id, { status: v })}
                    >
                      {ts(v)}
                    </Button>
                  ))}
                </div>
              </div>
              {s.status === "absent" || s.status === "late" ? (
                <Input
                  aria-label={t("note", { name: r.name })}
                  placeholder={t("notePlaceholder")}
                  maxLength={120}
                  value={s.note}
                  onChange={(e) => set(r.id, { note: e.target.value })}
                />
              ) : null}
            </li>
          );
        })}
      </ul>
      {error ? <ResultError error={error} /> : null}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onClose}>
          {t("cancel")}
        </Button>
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? (
            <>
              <Spinner aria-hidden="true" />
              {t("saving")}
            </>
          ) : (
            t("save")
          )}
        </Button>
      </div>
    </form>
  );
}
