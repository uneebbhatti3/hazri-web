"use client";

import { TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import {
  memo,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { usePathname, useRouter } from "@/i18n/navigation";
import {
  REASON_MIN,
  isMark,
  type MarkEntry,
  type MarksSheet,
  type SheetRow,
} from "@/lib/mock/exams-shared";

import { useMarksSheet, useSaveMarks } from "../hooks/use-exams";

import { useErrorText, useExamsActions } from "./exams-actions";
import { useNumbers } from "./shared";

type Cell = { text: string; absent: boolean };
type Draft = Record<string, Cell>;

const toCell = (r: SheetRow): Cell => ({
  text: r.marks === null ? "" : String(r.marks),
  absent: r.absent,
});
const parse = (text: string) => {
  const s = text.trim();
  return s === "" ? null : Number(s);
};
const same = (a: Cell | undefined, b: Cell | undefined) =>
  (a?.text ?? "") === (b?.text ?? "") &&
  (a?.absent ?? false) === (b?.absent ?? false);

/** One row. Memoised, so typing in one cell does not render the other rows. */
const Row = memo(function Row({
  row,
  index,
  cell,
  total,
  disabled,
  onText,
  onAbsent,
  onKey,
  onPaste,
  setRef,
}: {
  row: SheetRow;
  index: number;
  cell: Cell;
  total: number;
  disabled: boolean;
  onText: (id: string, text: string) => void;
  onAbsent: (id: string, absent: boolean) => void;
  onKey: (index: number, e: React.KeyboardEvent<HTMLInputElement>) => void;
  onPaste: (index: number, e: React.ClipboardEvent<HTMLInputElement>) => void;
  setRef: (index: number, el: HTMLInputElement | null) => void;
}) {
  const t = useTranslations("Exams.entry");
  const n = parse(cell.text);
  const invalid =
    !cell.absent &&
    cell.text.trim() !== "" &&
    (n === null || !isMark(n, total));
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)_6rem_auto] items-center gap-3 border-b py-2">
      <span className="text-muted-foreground w-10 text-sm tabular-nums">
        {row.roll}
      </span>
      <span className="truncate text-sm font-medium">{row.name}</span>
      <Input
        ref={(el) => setRef(index, el)}
        value={cell.absent ? "" : cell.text}
        inputMode="decimal"
        disabled={disabled || cell.absent}
        aria-label={t("marksFor", { name: row.name, total })}
        aria-invalid={invalid}
        aria-describedby={invalid ? `${row.pupilId}-err` : undefined}
        className="text-end tabular-nums"
        onChange={(e) => onText(row.pupilId, e.target.value)}
        onKeyDown={(e) => onKey(index, e)}
        onPaste={(e) => onPaste(index, e)}
      />
      <span className="flex items-center gap-2">
        <Checkbox
          id={`${row.pupilId}-abs`}
          checked={cell.absent}
          disabled={disabled}
          aria-label={t("absentFor", { name: row.name })}
          onCheckedChange={(c) => onAbsent(row.pupilId, c === true)}
        />
        <label htmlFor={`${row.pupilId}-abs`} className="text-sm">
          {t("absent")}
        </label>
      </span>
      {invalid ? (
        <span
          id={`${row.pupilId}-err`}
          role="alert"
          className="text-danger col-span-4 text-xs"
        >
          {t("invalid", { total })}
        </span>
      ) : null}
    </li>
  );
});

/** The marks entry sheet, opened by ?entry=<section>:<subject>. Loaded on first use. */
export default function MarksEntry({
  examId,
  sectionId,
  subject,
}: {
  examId: string;
  sectionId: string;
  subject: string;
}) {
  const t = useTranslations("Exams.entry");
  const errorText = useErrorText();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const query = useMarksSheet(examId, sectionId, subject, true);
  const sheet = query.data?.ok ? query.data.value : null;

  function close() {
    const next = new URLSearchParams(params);
    next.delete("entry");
    const s = next.toString();
    router.replace(s ? `${pathname}?${s}` : pathname, { scroll: false });
  }

  return (
    <Sheet open onOpenChange={() => undefined}>
      <SheetContent
        side="right"
        className="w-full gap-0 sm:max-w-xl"
        showCloseButton={false}
      >
        {sheet ? (
          <Editor sheet={sheet} onClose={close} />
        ) : (
          <>
            <SheetHeader>
              <SheetTitle>{t("title", { subject })}</SheetTitle>
              <SheetDescription>{t("loading")}</SheetDescription>
            </SheetHeader>
            <div className="grid gap-3 p-4" aria-busy={query.isPending}>
              {query.isPending ? (
                Array.from({ length: 8 }, (_, i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))
              ) : (
                <p role="alert" className="flex items-start gap-2 text-sm">
                  <TriangleAlert
                    aria-hidden="true"
                    className="text-danger mt-0.5 size-4 shrink-0"
                  />
                  {query.data && !query.data.ok
                    ? errorText(query.data.code, query.data.count)
                    : t("failed")}
                </p>
              )}
            </div>
            <SheetFooter>
              {query.isError ? (
                <Button variant="outline" onClick={() => void query.refetch()}>
                  {t("retry")}
                </Button>
              ) : null}
              <Button variant="outline" onClick={close}>
                {t("close")}
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

function Editor({
  sheet,
  onClose,
}: {
  sheet: MarksSheet;
  onClose: () => void;
}) {
  const t = useTranslations("Exams.entry");
  const errorText = useErrorText();
  const { announce } = useExamsActions();
  const { n, marks } = useNumbers();
  const save = useSaveMarks();
  const reasonId = useId();
  const total = sheet.paper.totalMarks;
  const [base, setBase] = useState<Draft>(() =>
    Object.fromEntries(sheet.rows.map((r) => [r.pupilId, toCell(r)])),
  );
  const [draft, setDraft] = useState<Draft>(base);
  const [reason, setReason] = useState("");
  const [tried, setTried] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [discard, setDiscard] = useState(false);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const rows = sheet.rows;
  const disabled = !sheet.canEdit || save.isPending;

  const dirty = useMemo(
    () => rows.some((r) => !same(draft[r.pupilId], base[r.pupilId])),
    [rows, draft, base],
  );

  // A closed tab with typed-in marks asks first.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const setRef = useCallback((i: number, el: HTMLInputElement | null) => {
    inputs.current[i] = el;
  }, []);
  const onText = useCallback((id: string, text: string) => {
    setDraft((d) => ({ ...d, [id]: { text, absent: false } }));
  }, []);
  const onAbsent = useCallback((id: string, absent: boolean) => {
    setDraft((d) => ({ ...d, [id]: { text: "", absent } }));
  }, []);
  const onKey = useCallback(
    (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
      const step =
        e.key === "Enter" || e.key === "ArrowDown"
          ? 1
          : e.key === "ArrowUp"
            ? -1
            : 0;
      if (!step) return;
      e.preventDefault();
      // Skip rows marked absent: they have no field to type in.
      let j = i + step;
      while (inputs.current[j] && inputs.current[j]!.disabled) j += step;
      inputs.current[j]?.focus();
      inputs.current[j]?.select();
    },
    [],
  );
  // A pasted column fills down from the focused row.
  const onPaste = useCallback(
    (i: number, e: React.ClipboardEvent<HTMLInputElement>) => {
      const lines = e.clipboardData
        .getData("text")
        .split(/\r?\n/)
        .map((l) => l.split("\t")[0]!.trim())
        .filter((l, k, all) => l !== "" || k < all.length - 1);
      if (lines.length < 2) return;
      e.preventDefault();
      setDraft((d) => {
        const next = { ...d };
        lines.forEach((line, k) => {
          const r = rows[i + k];
          if (!r) return;
          next[r.pupilId] = /^a(bsent)?$/i.test(line)
            ? { text: "", absent: true }
            : { text: line, absent: false };
        });
        return next;
      });
    },
    [rows],
  );

  const stats = useMemo(() => {
    const values: number[] = [];
    let invalid = 0;
    let absent = 0;
    for (const r of rows) {
      const c = draft[r.pupilId]!;
      if (c.absent) {
        absent++;
        continue;
      }
      const v = parse(c.text);
      if (v === null) continue;
      if (Number.isNaN(v) || !isMark(v, total)) invalid++;
      else values.push(v);
    }
    const sum = values.reduce((a, b) => a + b, 0);
    return {
      entered: values.length + absent,
      absent,
      invalid,
      average: values.length ? sum / values.length : null,
      highest: values.length ? Math.max(...values) : null,
      lowest: values.length ? Math.min(...values) : null,
      failing: values.filter((v) => v < sheet.paper.passMarks).length,
    };
  }, [rows, draft, total, sheet.paper.passMarks]);

  const shortReason = sheet.needsReason && reason.trim().length < REASON_MIN;

  async function submit(complete: boolean) {
    setTried(true);
    setError(null);
    if (stats.invalid > 0) return setError(t("fixInvalid"));
    if (shortReason) return;
    const entries: MarkEntry[] = [];
    for (const r of rows) {
      const c = draft[r.pupilId]!;
      if (same(c, base[r.pupilId])) continue;
      if (c.absent) entries.push({ pupilId: r.pupilId, marks: null });
      else if (c.text.trim() !== "")
        entries.push({ pupilId: r.pupilId, marks: parse(c.text) });
    }
    const result = await save.mutateAsync({
      examId: sheet.exam.id,
      sectionId: sheet.sectionId,
      subject: sheet.subject,
      entries,
      complete,
      reason: sheet.needsReason ? reason.trim() : undefined,
    });
    if (result.ok) {
      announce(
        complete
          ? t("completed", {
              subject: sheet.subject,
              section: sheet.sectionLabel,
            })
          : t("saved", { count: n(entries.length) }),
      );
      if (complete) return onClose();
      setBase(draft);
      return;
    }
    setError(errorText(result.code, result.count));
  }

  const allFilled = stats.entered === rows.length && stats.invalid === 0;

  return (
    <>
      <SheetHeader>
        <SheetTitle>
          {t("title", { subject: sheet.subject })} · {sheet.sectionLabel}
        </SheetTitle>
        <SheetDescription>
          {t("meta", {
            exam: sheet.exam.name,
            total: n(total),
            pass: n(sheet.paper.passMarks),
          })}
        </SheetDescription>
      </SheetHeader>
      <div
        className="grid gap-2 border-y px-4 py-3 text-sm"
        role="status"
        aria-live="polite"
      >
        <p>
          {t("progress", { done: n(stats.entered), total: n(rows.length) })}
        </p>
        <p className="text-muted-foreground">
          {t("stats", {
            average: stats.average === null ? "–" : marks(stats.average),
            highest: stats.highest === null ? "–" : marks(stats.highest),
            lowest: stats.lowest === null ? "–" : marks(stats.lowest),
            failing: n(stats.failing),
            absent: n(stats.absent),
          })}
        </p>
        {sheet.complete ? <p>{t("alreadyComplete")}</p> : null}
        {!sheet.canEdit ? <p>{t("readOnly")}</p> : null}
        <p className="text-muted-foreground text-xs">{t("help")}</p>
      </div>
      <ul
        className="min-h-0 flex-1 overflow-y-auto px-4"
        aria-label={t("list")}
      >
        {rows.map((r, i) => (
          <Row
            key={r.pupilId}
            row={r}
            index={i}
            cell={draft[r.pupilId]!}
            total={total}
            disabled={disabled}
            onText={onText}
            onAbsent={onAbsent}
            onKey={onKey}
            onPaste={onPaste}
            setRef={setRef}
          />
        ))}
      </ul>
      <SheetFooter className="border-t">
        {sheet.needsReason && sheet.canEdit ? (
          <Field data-invalid={tried && shortReason}>
            <FieldLabel htmlFor={reasonId}>{t("reason")}</FieldLabel>
            <Input
              id={reasonId}
              value={reason}
              maxLength={200}
              aria-invalid={tried && shortReason}
              onChange={(e) => setReason(e.target.value)}
            />
            {tried && shortReason ? (
              <FieldError>{t("reasonShort", { min: REASON_MIN })}</FieldError>
            ) : null}
          </Field>
        ) : null}
        {error ? (
          <p role="alert" className="text-danger text-sm">
            {error}
          </p>
        ) : null}
        <div className="flex flex-wrap justify-end gap-2">
          <Button
            variant="outline"
            onClick={() => (dirty ? setDiscard(true) : onClose())}
          >
            {t("close")}
          </Button>
          {sheet.canEdit ? (
            <>
              <Button
                variant="outline"
                disabled={!dirty || save.isPending}
                onClick={() => void submit(false)}
              >
                {save.isPending ? <Spinner aria-hidden="true" /> : null}
                {t("save")}
              </Button>
              <Button
                disabled={!allFilled || save.isPending}
                title={allFilled ? undefined : t("completeNeeds")}
                onClick={() => void submit(true)}
              >
                {t("complete")}
              </Button>
            </>
          ) : null}
        </div>
      </SheetFooter>
      <AlertDialog open={discard} onOpenChange={setDiscard}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("discardTitle")}</AlertDialogTitle>
            <AlertDialogDescription>{t("discardBody")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("keepEditing")}</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={onClose}>
              {t("discard")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
