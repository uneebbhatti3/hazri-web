"use client";

import { useDirection } from "@base-ui/react/direction-provider";
import { Check, Clock, Plane, X } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { memo, useCallback, useMemo, useState } from "react";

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
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import {
  STATUSES,
  type AttendanceStatus,
  type Roster,
} from "@/lib/mock/attendance-shared";

import { useRoster, useSave } from "../../hooks/use-attendance";
import { useAttendanceActions, type DialogAction } from "../actions-provider";

import { ResultError, SubmitButtons, type DialogProps } from "./parts";

type Props = DialogProps<Extract<DialogAction, { type: "mark" }>>;
const ICON = { present: Check, absent: X, late: Clock, leave: Plane } as const;

/** One student with the four-way control. Memoised, so a tap re-renders only this row. */
const Row = memo(function Row({
  row,
  status,
  note,
  disabled,
  onStatus,
  onNote,
}: {
  row: Roster["rows"][number];
  status: AttendanceStatus;
  note: string;
  disabled: boolean;
  onStatus: (id: string, s: AttendanceStatus) => void;
  onNote: (id: string, n: string) => void;
}) {
  const t = useTranslations("Attendance.sheet");
  return (
    <li className="grid gap-2 border-t px-3 py-2">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-muted-foreground w-10 text-sm tabular-nums">
          {row.roll}
        </span>
        <span className="min-w-0 flex-1 truncate font-medium">
          {row.name}
          {row.edited ? (
            <span className="text-muted-foreground text-xs font-normal">
              {" "}
              · {t("edited")}
            </span>
          ) : null}
        </span>
        <div
          role="group"
          aria-label={t("statusOf", { name: row.name })}
          className="flex gap-1"
        >
          {STATUSES.map((s) => {
            const Icon = ICON[s];
            return (
              <Button
                key={s}
                type="button"
                size="sm"
                variant={status === s ? "default" : "outline"}
                aria-pressed={status === s}
                aria-label={`${row.name}: ${t(`status.${s}`)}`}
                disabled={disabled}
                className="min-h-10 min-w-10"
                onClick={() => onStatus(row.studentId, s)}
              >
                <Icon aria-hidden="true" />
                <span className="max-sm:sr-only">{t(`status.${s}`)}</span>
              </Button>
            );
          })}
        </div>
      </div>
      {(status === "absent" || status === "leave") && !disabled ? (
        <Input
          aria-label={t("noteFor", { name: row.name })}
          placeholder={t("note")}
          value={note}
          onChange={(e) => onNote(row.studentId, e.target.value)}
          maxLength={200}
        />
      ) : null}
    </li>
  );
});

/** The marking sheet: everyone starts present, so marking is tapping the exceptions. */
export function MarkingSheet({ action, onClose, finalFocus }: Props) {
  const t = useTranslations("Attendance.sheet");
  const side = useDirection() === "rtl" ? "left" : "right";
  const roster = useRoster(action.sectionId, action.date);
  const [leaving, setLeaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const attempt = () => (dirty ? setLeaving(true) : onClose());

  return (
    <Sheet open onOpenChange={(open) => !open && attempt()}>
      <SheetContent
        side={side}
        finalFocus={finalFocus}
        className="w-full gap-0 overflow-y-auto data-[side=left]:w-full data-[side=right]:w-full data-[side=left]:sm:max-w-2xl data-[side=right]:sm:max-w-2xl"
      >
        {roster.isPending ? (
          <div className="grid gap-2 p-4">
            {Array.from({ length: 8 }, (_, i) => (
              <Skeleton key={i} className="h-12" />
            ))}
          </div>
        ) : !roster.data ? (
          <div className="p-4">
            <SheetTitle>{t("title")}</SheetTitle>
            <ResultError error="notFound" />
          </div>
        ) : (
          <Body
            roster={roster.data}
            onClose={onClose}
            onDirty={() => setDirty(true)}
          />
        )}
        <AlertDialog open={leaving} onOpenChange={setLeaving}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t("discardTitle")}</AlertDialogTitle>
              <AlertDialogDescription>
                {t("discardBody")}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t("keepEditing")}</AlertDialogCancel>
              <Button variant="destructive" onClick={onClose}>
                {t("discard")}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </SheetContent>
    </Sheet>
  );
}

function Body({
  roster,
  onClose,
  onDirty,
}: {
  roster: Roster;
  onClose: () => void;
  onDirty: () => void;
}) {
  const t = useTranslations("Attendance.sheet");
  const td = useTranslations("Attendance.dialog");
  const format = useFormatter();
  const { announce } = useAttendanceActions();
  const save = useSave();
  const [status, setStatus] = useState(
    () => new Map(roster.rows.map((r) => [r.studentId, r.status])),
  );
  const [notes, setNotes] = useState(
    () => new Map(roster.rows.map((r) => [r.studentId, r.note])),
  );
  const [confirmAll, setConfirmAll] = useState(false);
  const [error, setError] = useState<{ error: string; detail?: string } | null>(
    null,
  );
  const disabled = !roster.editable;

  const onStatus = useCallback(
    (id: string, s: AttendanceStatus) => {
      onDirty();
      setStatus((prev) => new Map(prev).set(id, s));
    },
    [onDirty],
  );
  const onNote = useCallback(
    (id: string, n: string) => {
      onDirty();
      setNotes((prev) => new Map(prev).set(id, n));
    },
    [onDirty],
  );

  const counts = useMemo(() => {
    const c: Record<AttendanceStatus, number> = {
      present: 0,
      absent: 0,
      late: 0,
      leave: 0,
    };
    for (const s of status.values()) c[s]++;
    return c;
  }, [status]);
  const everyoneAbsent =
    roster.rows.length > 0 && counts.absent === roster.rows.length;

  async function submit(force = false) {
    if (everyoneAbsent && !force) return setConfirmAll(true);
    const result = await save.mutateAsync({
      sectionId: roster.sectionId,
      date: roster.date,
      records: roster.rows.map((r) => ({
        studentId: r.studentId,
        status: status.get(r.studentId)!,
        note: notes.get(r.studentId) ?? "",
      })),
    });
    if (result.ok) {
      announce(t("saved", { label: roster.label }));
      return onClose();
    }
    setError(result);
  }

  const date = format.dateTime(new Date(`${roster.date}T12:00:00Z`), {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  return (
    <>
      <SheetHeader>
        <SheetTitle>{t("titleFor", { label: roster.label })}</SheetTitle>
        <SheetDescription>
          {date}
          {roster.markedBy && roster.markedAt
            ? ` · ${t("markedBy", { name: roster.markedBy, time: format.dateTime(new Date(`${roster.markedAt}:00Z`), { hour: "numeric", minute: "2-digit", timeZone: "UTC" }) })}`
            : ""}
        </SheetDescription>
      </SheetHeader>
      {roster.blocked ? (
        <p role="alert" className="text-warning px-4 text-sm">
          {roster.blocked === "future"
            ? t("future")
            : t("notSchoolDay", {
                reason:
                  roster.blocked === "sunday" ? t("sunday") : roster.blocked,
              })}
        </p>
      ) : !roster.editable ? (
        <p role="status" className="text-muted-foreground px-4 text-sm">
          {t("readOnly")}
        </p>
      ) : null}
      {roster.rows.length === 0 ? (
        <p className="text-muted-foreground p-4 text-sm">{t("noStudents")}</p>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
          className="grid gap-3 p-4"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled}
              onClick={() => {
                onDirty();
                setStatus(
                  new Map(roster.rows.map((r) => [r.studentId, "present"])),
                );
              }}
            >
              {t("allPresent")}
            </Button>
            <p
              role="status"
              className="text-muted-foreground text-sm tabular-nums"
            >
              {STATUSES.map(
                (s) => `${t(`status.${s}`)} ${format.number(counts[s])}`,
              ).join(" · ")}
            </p>
          </div>
          <ul className="overflow-hidden rounded-lg border">
            {roster.rows.map((r) => (
              <Row
                key={r.studentId}
                row={r}
                status={status.get(r.studentId)!}
                note={notes.get(r.studentId) ?? ""}
                disabled={disabled}
                onStatus={onStatus}
                onNote={onNote}
              />
            ))}
          </ul>
          {error ? <ResultError {...error} /> : null}
          <SubmitButtons
            pending={save.isPending}
            disabled={disabled}
            label={t("save")}
            onCancel={onClose}
          />
        </form>
      )}
      <AlertDialog open={confirmAll} onOpenChange={setConfirmAll}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("allAbsentTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("allAbsentBody", { label: roster.label })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{td("cancel")}</AlertDialogCancel>
            <Button
              onClick={() => {
                setConfirmAll(false);
                void submit(true);
              }}
            >
              {t("saveAnyway")}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
