"use client";

import { Check, Clock, Plane, X } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { memo, useCallback, useEffect, useMemo, useState } from "react";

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
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  STATUSES,
  type AttendanceStatus,
  type Roster,
} from "@/lib/mock/attendance-shared";

import { useSave } from "../../hooks/use-attendance";
import { useAttendanceActions } from "../actions-provider";
import { ResultError, SubmitButtons } from "../sheet/parts";

// The chosen status takes its colour; the others stay plain.
const TONE: Record<AttendanceStatus, string> = {
  present: "border-success bg-success/15 text-success",
  absent: "border-danger bg-danger/15 text-danger",
  late: "border-orange bg-orange/15 text-orange",
  leave: "border-gold bg-gold/15 text-gold",
};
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
    <li className="grid gap-2 border-t px-3 py-2 first:border-t-0">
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
                variant="outline"
                aria-pressed={status === s}
                aria-label={`${row.name}: ${t(`status.${s}`)}`}
                disabled={disabled}
                className={cn("min-h-10 min-w-10", status === s && TONE[s])}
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

/** Today's attendance for one section: everyone starts present, so marking is tapping the exceptions. */
export function MarkForm({ roster }: { roster: Roster }) {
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
  const [dirty, setDirty] = useState(false);
  const [confirmAll, setConfirmAll] = useState(false);
  const [error, setError] = useState<{ error: string; detail?: string } | null>(
    null,
  );
  const disabled = !roster.editable;

  // shortcut: guards reload and closing the tab only, not in-app links; upgrade with a navigation guard if needed.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const onStatus = useCallback((id: string, s: AttendanceStatus) => {
    setDirty(true);
    setStatus((prev) => new Map(prev).set(id, s));
  }, []);
  const onNote = useCallback((id: string, n: string) => {
    setDirty(true);
    setNotes((prev) => new Map(prev).set(id, n));
  }, []);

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
      setDirty(false);
      setError(null);
      return announce(t("saved", { label: roster.label }));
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
  const time = roster.markedAt
    ? format.dateTime(new Date(`${roster.markedAt}:00Z`), {
        hour: "numeric",
        minute: "2-digit",
        timeZone: "UTC",
      })
    : "";
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("titleFor", { label: roster.label })}</CardTitle>
        <CardDescription>
          {date}
          {roster.markedBy && roster.markedAt
            ? ` · ${t("markedBy", { name: roster.markedBy, time })}`
            : ""}
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        {roster.blocked ? (
          <p role="alert" className="text-warning text-sm">
            {roster.blocked === "future"
              ? t("future")
              : t("notSchoolDay", {
                  reason:
                    roster.blocked === "sunday" ? t("sunday") : roster.blocked,
                })}
          </p>
        ) : !roster.editable ? (
          <p role="status" className="text-muted-foreground text-sm">
            {t("readOnly")}
          </p>
        ) : null}
        {roster.rows.length === 0 ? (
          <p className="text-muted-foreground text-sm">{t("noStudents")}</p>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void submit();
            }}
            className="grid gap-3"
          >
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={disabled || counts.present === roster.rows.length}
                onClick={() => {
                  setDirty(true);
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
            {disabled ? null : (
              <SubmitButtons
                pending={save.isPending}
                label={t("save")}
                onCancel={() => {
                  setStatus(
                    new Map(roster.rows.map((r) => [r.studentId, r.status])),
                  );
                  setNotes(
                    new Map(roster.rows.map((r) => [r.studentId, r.note])),
                  );
                  setDirty(false);
                }}
                cancelLabel={t("reset")}
              />
            )}
          </form>
        )}
      </CardContent>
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
    </Card>
  );
}
