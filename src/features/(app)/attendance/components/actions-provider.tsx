"use client";

import { CircleCheck } from "lucide-react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { Card } from "@/components/ui/card";

export type DialogAction =
  | { type: "mark"; sectionId: string; date: string }
  | { type: "pick"; date: string }
  | {
      type: "correct";
      studentId: string;
      name: string;
      date: string;
      status: string;
      needsReason: boolean;
    }
  | {
      type: "message";
      name: string;
      sectionLabel: string;
      guardianName: string;
      guardianPhone: string;
      absentDays: number;
    };

export type Permissions = { mark: boolean; export: boolean };

// Each dialog is its own chunk. Hovering or focusing a trigger loads it ahead of the click.
const loaders = {
  mark: () => import("./sheet/marking-sheet"),
  pick: () => import("./sheet/section-picker"),
  correct: () => import("./sheet/correct-dialog"),
  message: () => import("./cards/absence-message"),
};
const MarkingSheet = dynamic(() => loaders.mark().then((m) => m.MarkingSheet));
const SectionPicker = dynamic(() =>
  loaders.pick().then((m) => m.SectionPicker),
);
const CorrectDialog = dynamic(() =>
  loaders.correct().then((m) => m.CorrectDialog),
);
const AbsenceMessage = dynamic(() =>
  loaders.message().then((m) => m.AbsenceMessage),
);

type Ctx = {
  permissions: Permissions;
  /** The mock clock's date: a correction on any other day needs a reason. */
  today: string;
  open: (action: DialogAction, returnTo?: HTMLElement | null) => void;
  preload: (type: DialogAction["type"]) => void;
  announce: (message: string) => void;
  /** The table or register on screen registers what Export CSV downloads. */
  setExport: (data: { name: string; rows: string[][] } | null) => void;
  exportCsv: () => void;
};
const ActionsContext = createContext<Ctx | null>(null);

export function useAttendanceActions() {
  const ctx = useContext(ActionsContext);
  if (!ctx)
    throw new Error("useAttendanceActions needs AttendanceActionsProvider");
  return ctx;
}

/** Holds the one open sheet or dialog and the saved message. ?mark=<section> opens the marking sheet. */
export function AttendanceActionsProvider({
  permissions,
  today,
  children,
}: {
  permissions: Permissions;
  /** The date the page is showing, for ?mark=. */
  today: string;
  children: React.ReactNode;
}) {
  const params = useSearchParams();
  const [action, setAction] = useState<DialogAction | null>(() => {
    const mark = params.get("mark");
    if (mark === null) return null;
    return mark
      ? { type: "mark", sectionId: mark, date: today }
      : { type: "pick", date: today };
  });
  const [message, setMessage] = useState<string | null>(null);
  const returnTo = useRef<HTMLElement | null>(null);

  const open = useCallback((a: DialogAction, el?: HTMLElement | null) => {
    returnTo.current = el ?? (document.activeElement as HTMLElement | null);
    setAction(a);
  }, []);
  const preload = useCallback(
    (type: DialogAction["type"]) => void loaders[type](),
    [],
  );
  const announce = useCallback((m: string) => setMessage(m), []);
  const exportData = useRef<{ name: string; rows: string[][] } | null>(null);
  const setExport = useCallback(
    (d: { name: string; rows: string[][] } | null) => {
      exportData.current = d;
    },
    [],
  );
  const exportCsv = useCallback(() => {
    const d = exportData.current;
    if (!d) return;
    const cell = (v: string) =>
      /[",\n]/.test(v) ? `"${v.replaceAll('"', '""')}"` : v;
    const csv = d.rows.map((r) => r.map(cell).join(",")).join("\n");
    const url = URL.createObjectURL(
      new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `${d.name}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 4000);
    return () => clearTimeout(timer);
  }, [message]);

  const value = useMemo(
    () => ({
      permissions,
      today,
      open,
      preload,
      announce,
      setExport,
      exportCsv,
    }),
    [permissions, today, open, preload, announce, setExport, exportCsv],
  );
  const close = () => setAction(null);
  const focusBack = () => returnTo.current;

  return (
    <ActionsContext.Provider value={value}>
      {children}
      {action?.type === "mark" ? (
        <MarkingSheet action={action} onClose={close} finalFocus={focusBack} />
      ) : null}
      {action?.type === "pick" ? (
        <SectionPicker action={action} onClose={close} finalFocus={focusBack} />
      ) : null}
      {action?.type === "correct" ? (
        <CorrectDialog action={action} onClose={close} finalFocus={focusBack} />
      ) : null}
      {action?.type === "message" ? (
        <AbsenceMessage
          action={action}
          onClose={close}
          finalFocus={focusBack}
        />
      ) : null}
      <div
        role="status"
        aria-live="polite"
        className="fixed end-4 bottom-4 z-50 print:hidden"
      >
        {message ? (
          <Card
            size="sm"
            className="flex-row items-center gap-2 px-4 shadow-md"
          >
            <CircleCheck aria-hidden="true" className="text-success size-4" />
            <span className="text-sm font-medium">{message}</span>
          </Card>
        ) : null}
      </div>
    </ActionsContext.Provider>
  );
}
