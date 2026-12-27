"use client";

import { useDirection } from "@base-ui/react/direction-provider";
import { Plus, Trash2 } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DAYS,
  MIN_PERIOD_MINUTES,
  toMinutes,
  type BellPeriod,
  type Day,
} from "@/lib/mock/timetable-shared";

import { useBellSchedule, useUpdateBell } from "../../hooks/use-timetable";
import { formatDay } from "../../lib/format";
import { useTimetableActions } from "../actions-provider";

import { FormButtons, ResultError } from "./dialog-parts";

type Row = { start: string; end: string; type: "lesson" | "break" };

/** Edit the bell schedule: periods and breaks, and how many periods each day runs. */
export function TimingsSheet({
  onClose,
  finalFocus,
}: {
  onClose: () => void;
  finalFocus: () => HTMLElement | null;
}) {
  const bell = useBellSchedule();
  return (
    <TimingsShell onClose={onClose} finalFocus={finalFocus}>
      {bell.isPending || !bell.data ? (
        <div className="grid gap-2 p-4">
          <Skeleton className="h-9" />
          <Skeleton className="h-9" />
          <Skeleton className="h-9" />
        </div>
      ) : (
        <TimingsForm
          initial={bell.data.periods}
          perDay={bell.data.perDay}
          onClose={onClose}
        />
      )}
    </TimingsShell>
  );
}

function TimingsShell({
  onClose,
  finalFocus,
  children,
}: {
  onClose: () => void;
  finalFocus: () => HTMLElement | null;
  children: React.ReactNode;
}) {
  const t = useTranslations("Timetable.timings");
  const side = useDirection() === "rtl" ? "left" : "right";
  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side={side}
        finalFocus={finalFocus}
        className="gap-0 overflow-y-auto data-[side=left]:w-full data-[side=right]:w-full data-[side=left]:sm:w-2/3 data-[side=left]:sm:max-w-none data-[side=right]:sm:w-2/3 data-[side=right]:sm:max-w-none"
      >
        <SheetHeader>
          <SheetTitle>{t("title")}</SheetTitle>
          <SheetDescription>{t("description")}</SheetDescription>
        </SheetHeader>
        {children}
      </SheetContent>
    </Sheet>
  );
}

function TimingsForm({
  initial,
  perDay,
  onClose,
}: {
  initial: BellPeriod[];
  perDay: Record<Day, number>;
  onClose: () => void;
}) {
  const t = useTranslations("Timetable.timings");
  const format = useFormatter();
  const { announce } = useTimetableActions();
  const update = useUpdateBell();
  const [rows, setRows] = useState<Row[]>(
    initial.map(({ start, end, type }) => ({ start, end, type })),
  );
  const [days, setDays] = useState<Record<Day, number>>(perDay);
  const [error, setError] = useState<{ error: string; detail?: string } | null>(
    null,
  );

  const lessonNumber = (index: number) =>
    rows.slice(0, index + 1).filter((r) => r.type === "lesson").length;
  const set = (index: number, patch: Partial<Row>) =>
    setRows((prev) =>
      prev.map((r, i) => (i === index ? { ...r, ...patch } : r)),
    );
  const problem = (row: Row, index: number) => {
    if (!row.start || !row.end) return "invalid";
    if (toMinutes(row.end) - toMinutes(row.start) < MIN_PERIOD_MINUTES)
      return "tooShort";
    const prev = rows[index - 1];
    if (prev && toMinutes(row.start) < toMinutes(prev.end)) {
      return toMinutes(row.start) < toMinutes(prev.start) ? "order" : "overlap";
    }
    return null;
  };
  const firstProblem = rows.map(problem).find(Boolean) ?? null;
  const lessons = rows.filter((r) => r.type === "lesson").length;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (firstProblem) return setError({ error: firstProblem });
    const result = await update.mutateAsync({
      periods: rows.map((r, i) => ({
        ...r,
        number: r.type === "lesson" ? lessonNumber(i) : null,
      })),
      perDay: days,
    });
    if (result.ok) {
      announce(t("saved"));
      return onClose();
    }
    setError(result);
  }

  return (
    <form onSubmit={submit} className="grid gap-4 p-4">
      <p className="text-muted-foreground text-sm">{t("mapNote")}</p>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("number")}</TableHead>
            <TableHead>{t("start")}</TableHead>
            <TableHead>{t("end")}</TableHead>
            <TableHead>{t("type")}</TableHead>
            <TableHead className="sr-only">{t("remove")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row, i) => {
            const bad = problem(row, i);
            return (
              <TableRow key={i}>
                <TableCell className="tabular-nums">
                  {row.type === "lesson" ? lessonNumber(i) : "—"}
                </TableCell>
                <TableCell>
                  <Input
                    type="time"
                    aria-label={t("start")}
                    aria-invalid={Boolean(bad)}
                    value={row.start}
                    onChange={(e) => set(i, { start: e.target.value })}
                  />
                </TableCell>
                <TableCell>
                  <Input
                    type="time"
                    aria-label={t("end")}
                    aria-invalid={Boolean(bad)}
                    value={row.end}
                    onChange={(e) => set(i, { end: e.target.value })}
                  />
                </TableCell>
                <TableCell>
                  <Select
                    items={[
                      { value: "lesson", label: t("lesson") },
                      { value: "break", label: t("break") },
                    ]}
                    value={row.type}
                    onValueChange={(v) =>
                      v && set(i, { type: v as Row["type"] })
                    }
                  >
                    <SelectTrigger aria-label={t("type")}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="lesson">{t("lesson")}</SelectItem>
                      <SelectItem value="break">{t("break")}</SelectItem>
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={t("removeRow", { n: i + 1 })}
                    onClick={() =>
                      setRows((prev) => prev.filter((_, k) => k !== i))
                    }
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      <Button
        type="button"
        variant="outline"
        className="w-fit"
        onClick={() => {
          const last = rows[rows.length - 1];
          setRows((prev) => [
            ...prev,
            {
              start: last?.end ?? "08:00",
              end: last?.end ?? "08:40",
              type: "lesson",
            },
          ]);
        }}
      >
        <Plus aria-hidden="true" />
        {t("add")}
      </Button>
      <fieldset className="grid gap-2">
        <legend className="text-sm font-medium">{t("perDay")}</legend>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {DAYS.map((d) => (
            <label key={d} className="grid gap-1 text-xs">
              {formatDay(format, d)}
              <Input
                type="number"
                inputMode="numeric"
                min={0}
                max={lessons}
                value={days[d]}
                onChange={(e) =>
                  setDays((prev) => ({ ...prev, [d]: Number(e.target.value) }))
                }
              />
            </label>
          ))}
        </div>
      </fieldset>
      {error ? <ResultError {...error} /> : null}
      <FormButtons
        pending={update.isPending}
        label={t("save")}
        onCancel={onClose}
      />
    </form>
  );
}
