"use client";

import { CircleCheck } from "lucide-react";
import dynamic from "next/dynamic";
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
import type { SlotTarget } from "@/lib/mock/timetable-shared";

export type DialogAction =
  | { type: "slot"; target: SlotTarget; label: string }
  | { type: "substitute"; target: SlotTarget }
  | { type: "timings" }
  | { type: "confirmClear"; target: SlotTarget; label: string }
  | { type: "confirmRemove"; target: SlotTarget; label: string };

export type Permissions = {
  editSlots: boolean;
  assignSubstitute: boolean;
  manageTimings: boolean;
};

/** What the Export CSV button downloads: the board that is on screen. */
export type ExportData = { name: string; rows: string[][] };

// Each dialog is its own chunk. Hovering or focusing a trigger loads it ahead of the click.
const loaders = {
  slot: () => import("./dialogs/slot-dialog"),
  substitute: () => import("./dialogs/substitute-dialog"),
  timings: () => import("./dialogs/timings-sheet"),
  confirm: () => import("./dialogs/confirm-dialog"),
};
const SlotDialog = dynamic(() => loaders.slot().then((m) => m.SlotDialog));
const SubstituteDialog = dynamic(() =>
  loaders.substitute().then((m) => m.SubstituteDialog),
);
const TimingsSheet = dynamic(() =>
  loaders.timings().then((m) => m.TimingsSheet),
);
const ConfirmDialog = dynamic(() =>
  loaders.confirm().then((m) => m.ConfirmDialog),
);

const CHUNK: Record<DialogAction["type"], keyof typeof loaders> = {
  slot: "slot",
  substitute: "substitute",
  timings: "timings",
  confirmClear: "confirm",
  confirmRemove: "confirm",
};

type Ctx = {
  permissions: Permissions;
  open: (action: DialogAction, returnTo?: HTMLElement | null) => void;
  preload: (type: DialogAction["type"]) => void;
  announce: (message: string) => void;
  /** The board registers what it shows so the header can export it. */
  setExport: (data: ExportData | null) => void;
  exportCsv: () => void;
};
const ActionsContext = createContext<Ctx | null>(null);

export function useTimetableActions() {
  const ctx = useContext(ActionsContext);
  if (!ctx)
    throw new Error("useTimetableActions needs TimetableActionsProvider");
  return ctx;
}

const csvCell = (v: string) =>
  /[",\n]/.test(v) ? `"${v.replaceAll('"', '""')}"` : v;

/** Holds the one open dialog for the page, the saved message and the export source. */
export function TimetableActionsProvider({
  permissions,
  children,
}: {
  permissions: Permissions;
  children: React.ReactNode;
}) {
  const [action, setAction] = useState<DialogAction | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const exportData = useRef<ExportData | null>(null);

  const open = useCallback((a: DialogAction, el?: HTMLElement | null) => {
    returnTo.current = el ?? (document.activeElement as HTMLElement | null);
    setAction(a);
  }, []);
  const preload = useCallback(
    (type: DialogAction["type"]) => void loaders[CHUNK[type]](),
    [],
  );
  const announce = useCallback((m: string) => setMessage(m), []);
  const setExport = useCallback((data: ExportData | null) => {
    exportData.current = data;
  }, []);
  const exportCsv = useCallback(() => {
    const data = exportData.current;
    if (!data) return;
    const csv = data.rows.map((r) => r.map(csvCell).join(",")).join("\n");
    const url = URL.createObjectURL(
      new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `${data.name}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 4000);
    return () => clearTimeout(timer);
  }, [message]);

  const value = useMemo(
    () => ({ permissions, open, preload, announce, setExport, exportCsv }),
    [permissions, open, preload, announce, setExport, exportCsv],
  );
  const close = () => setAction(null);
  const focusBack = () => returnTo.current;

  return (
    <ActionsContext.Provider value={value}>
      {children}
      {action?.type === "slot" ? (
        <SlotDialog action={action} onClose={close} finalFocus={focusBack} />
      ) : null}
      {action?.type === "substitute" ? (
        <SubstituteDialog
          action={action}
          onClose={close}
          finalFocus={focusBack}
        />
      ) : null}
      {action?.type === "timings" ? (
        <TimingsSheet onClose={close} finalFocus={focusBack} />
      ) : null}
      {action?.type === "confirmClear" || action?.type === "confirmRemove" ? (
        <ConfirmDialog action={action} onClose={close} finalFocus={focusBack} />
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
