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
import { usePathname, useRouter } from "@/i18n/navigation";

export type Permissions = {
  manage: boolean;
  mark: boolean;
  leave: boolean;
  viewSalary: boolean;
};

type Local =
  { type: "edit"; id: string } | { type: "end"; id: string; name: string };

// Each sheet and dialog is its own chunk. Hovering or focusing a trigger loads it ahead of the click.
const loaders = {
  staff: () => import("./dialogs/staff-sheet"),
  mark: () => import("./dialogs/mark-sheet"),
  record: () => import("./dialogs/record-leave-sheet"),
  request: () => import("./dialogs/request-sheet"),
  end: () => import("./dialogs/end-dialog"),
};
const StaffSheet = dynamic(() => loaders.staff().then((m) => m.StaffSheet));
const MarkSheet = dynamic(() => loaders.mark().then((m) => m.MarkSheet));
const RecordLeaveSheet = dynamic(() =>
  loaders.record().then((m) => m.RecordLeaveSheet),
);
const RequestSheet = dynamic(() =>
  loaders.request().then((m) => m.RequestSheet),
);
const EndDialog = dynamic(() => loaders.end().then((m) => m.EndDialog));

type Ctx = {
  permissions: Permissions;
  today: string;
  openAdd: () => void;
  openEdit: (id: string) => void;
  openEnd: (id: string, name: string) => void;
  openMark: (date?: string) => void;
  openRecord: (staffId?: string) => void;
  openRequest: (id: string) => void;
  preload: (name: keyof typeof loaders) => void;
  announce: (message: string) => void;
};
const ActionsContext = createContext<Ctx | null>(null);

export function useStaffActions() {
  const ctx = useContext(ActionsContext);
  if (!ctx) throw new Error("useStaffActions needs StaffActionsProvider");
  return ctx;
}

const OVERLAY_PARAMS = ["add", "mark", "record", "staff", "request"];

/** Holds the open sheet or dialog and the saved message. Add, mark, record and request live in the URL. */
export function StaffActionsProvider({
  permissions,
  today,
  children,
}: {
  permissions: Permissions;
  today: string;
  children: React.ReactNode;
}) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [local, setLocal] = useState<Local | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const returnTo = useRef<HTMLElement | null>(null);

  const go = useCallback(
    (patch: Record<string, string | null>) => {
      returnTo.current = document.activeElement as HTMLElement | null;
      const q = new URLSearchParams(params.toString());
      for (const [k, v] of Object.entries(patch)) {
        if (v === null) q.delete(k);
        else q.set(k, v);
      }
      const text = q.toString();
      router.replace(text ? `${pathname}?${text}` : pathname, {
        scroll: false,
      });
    },
    [params, pathname, router],
  );
  const close = useCallback(() => {
    setLocal(null);
    go(Object.fromEntries(OVERLAY_PARAMS.map((k) => [k, null])));
  }, [go]);

  const preload = useCallback(
    (name: keyof typeof loaders) => void loaders[name](),
    [],
  );
  const announce = useCallback((m: string) => setMessage(m), []);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 4000);
    return () => clearTimeout(timer);
  }, [message]);

  const value = useMemo<Ctx>(
    () => ({
      permissions,
      today,
      openAdd: () => go({ add: "1" }),
      openEdit: (id) => setLocal({ type: "edit", id }),
      openEnd: (id, name) => setLocal({ type: "end", id, name }),
      openMark: (date) => go({ mark: "1", ...(date ? { date } : {}) }),
      openRecord: (staffId) => go({ record: "1", staff: staffId ?? null }),
      openRequest: (id) => go({ request: id }),
      preload,
      announce,
    }),
    [permissions, today, go, preload, announce],
  );

  const finalFocus = () => returnTo.current;
  const request = params.get("request");
  return (
    <ActionsContext.Provider value={value}>
      {children}
      {(params.get("add") === "1" && permissions.manage) ||
      local?.type === "edit" ? (
        <StaffSheet
          editId={local?.type === "edit" ? local.id : null}
          onClose={close}
          finalFocus={finalFocus}
        />
      ) : null}
      {params.get("mark") === "1" && permissions.mark ? (
        <MarkSheet
          date={params.get("date") ?? today}
          onClose={close}
          finalFocus={finalFocus}
        />
      ) : null}
      {params.get("record") === "1" && permissions.leave ? (
        <RecordLeaveSheet
          staffId={params.get("staff") ?? ""}
          onClose={close}
          finalFocus={finalFocus}
        />
      ) : null}
      {request ? (
        <RequestSheet id={request} onClose={close} finalFocus={finalFocus} />
      ) : null}
      {local?.type === "end" && permissions.manage ? (
        <EndDialog
          id={local.id}
          name={local.name}
          onClose={close}
          finalFocus={finalFocus}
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
