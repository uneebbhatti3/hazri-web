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

export type RowRef = {
  id: string;
  name: string;
  sectionId: string;
  sectionLabel: string;
  roll: string;
  duesPaisa: number;
  overdueDays: number;
  guardianName: string;
  guardianPhone: string;
};

export type DialogAction =
  | { type: "admit" }
  | { type: "edit"; id: string }
  | { type: "section"; row: RowRef }
  | { type: "withdraw"; row: RowRef }
  | { type: "reminder"; row: RowRef };

export type Permissions = {
  create: boolean;
  update: boolean;
  changeSection: boolean;
  withdraw: boolean;
  viewFees: boolean;
  viewContact: boolean;
};

// Each dialog is its own chunk. Hovering or focusing a trigger loads it ahead of the click.
const loaders = {
  admit: () => import("./dialogs/admission-sheet"),
  section: () => import("./dialogs/section-dialog"),
  withdraw: () => import("./dialogs/withdraw-dialog"),
  reminder: () => import("./dialogs/reminder-dialog"),
};
const AdmissionSheet = dynamic(() =>
  loaders.admit().then((m) => m.AdmissionSheet),
);
const SectionDialog = dynamic(() =>
  loaders.section().then((m) => m.SectionDialog),
);
const WithdrawDialog = dynamic(() =>
  loaders.withdraw().then((m) => m.WithdrawDialog),
);
const ReminderDialog = dynamic(() =>
  loaders.reminder().then((m) => m.ReminderDialog),
);

const CHUNK: Record<DialogAction["type"], keyof typeof loaders> = {
  admit: "admit",
  edit: "admit",
  section: "section",
  withdraw: "withdraw",
  reminder: "reminder",
};

type Ctx = {
  permissions: Permissions;
  open: (action: DialogAction, returnTo?: HTMLElement | null) => void;
  preload: (type: DialogAction["type"]) => void;
  announce: (message: string) => void;
};
const ActionsContext = createContext<Ctx | null>(null);

export function useStudentsActions() {
  const ctx = useContext(ActionsContext);
  if (!ctx) throw new Error("useStudentsActions needs StudentsActionsProvider");
  return ctx;
}

/** Holds the one open sheet or dialog for the page and the saved message. */
export function StudentsActionsProvider({
  permissions,
  children,
}: {
  permissions: Permissions;
  children: React.ReactNode;
}) {
  // ?add=1 opens admission, so other pages can link straight to it.
  const params = useSearchParams();
  const [action, setAction] = useState<DialogAction | null>(
    params.get("add") === "1" && permissions.create ? { type: "admit" } : null,
  );
  const [message, setMessage] = useState<string | null>(null);
  const returnTo = useRef<HTMLElement | null>(null);

  const open = useCallback((a: DialogAction, el?: HTMLElement | null) => {
    returnTo.current = el ?? (document.activeElement as HTMLElement | null);
    setAction(a);
  }, []);
  const preload = useCallback(
    (type: DialogAction["type"]) => void loaders[CHUNK[type]](),
    [],
  );
  const announce = useCallback((m: string) => setMessage(m), []);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 4000);
    return () => clearTimeout(timer);
  }, [message]);

  const value = useMemo(
    () => ({ permissions, open, preload, announce }),
    [permissions, open, preload, announce],
  );
  const close = () => setAction(null);
  const focusBack = () => returnTo.current;

  return (
    <ActionsContext.Provider value={value}>
      {children}
      {action?.type === "admit" || action?.type === "edit" ? (
        <AdmissionSheet
          action={action}
          onClose={close}
          finalFocus={focusBack}
        />
      ) : null}
      {action?.type === "section" ? (
        <SectionDialog action={action} onClose={close} finalFocus={focusBack} />
      ) : null}
      {action?.type === "withdraw" ? (
        <WithdrawDialog
          action={action}
          onClose={close}
          finalFocus={focusBack}
        />
      ) : null}
      {action?.type === "reminder" ? (
        <ReminderDialog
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
