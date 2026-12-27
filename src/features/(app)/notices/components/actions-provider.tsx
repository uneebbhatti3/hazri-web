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
  create: boolean;
  update: boolean;
  publish: boolean;
  delete: boolean;
  dues: boolean;
  readStatus: boolean;
  exportRecipients: boolean;
};

export type Confirm =
  | { type: "publish" | "unpublish" | "delete"; id: string; title: string }
  | { type: "bulkUnpublish"; ids: string[] };

// Each sheet and dialog is its own chunk. Hovering or focusing a trigger loads it ahead of the click.
const loaders = {
  detail: () => import("./sheets/detail-sheet"),
  compose: () => import("./sheets/compose-sheet"),
  confirm: () => import("./dialogs/confirm-dialogs"),
};
const DetailSheet = dynamic(() => loaders.detail().then((m) => m.DetailSheet));
const ComposeSheet = dynamic(() =>
  loaders.compose().then((m) => m.ComposeSheet),
);
const ConfirmDialogs = dynamic(() =>
  loaders.confirm().then((m) => m.ConfirmDialogs),
);

type Ctx = {
  permissions: Permissions;
  manager: boolean;
  open: (id: string, tab?: string) => void;
  openCreate: () => void;
  openEdit: (id: string) => void;
  confirm: (c: Confirm) => void;
  preload: (name: keyof typeof loaders) => void;
  announce: (message: string) => void;
};
const ActionsContext = createContext<Ctx | null>(null);

export function useNoticeActions() {
  const ctx = useContext(ActionsContext);
  if (!ctx) throw new Error("useNoticeActions needs NoticeActionsProvider");
  return ctx;
}

const OVERLAY = ["notice", "tab", "create", "edit", "dues"];

/** Holds the open sheet or dialog and the saved message. The sheets live in the URL. */
export function NoticeActionsProvider({
  permissions,
  manager,
  children,
}: {
  permissions: Permissions;
  manager: boolean;
  children: React.ReactNode;
}) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const returnTo = useRef<HTMLElement | null>(null);

  const go = useCallback(
    (patch: Record<string, string | null>) => {
      returnTo.current = document.activeElement as HTMLElement | null;
      const q = new URLSearchParams(params.toString());
      for (const k of OVERLAY) q.delete(k);
      for (const [k, v] of Object.entries(patch)) if (v !== null) q.set(k, v);
      const text = q.toString();
      router.replace(text ? `${pathname}?${text}` : pathname, {
        scroll: false,
      });
    },
    [params, pathname, router],
  );
  // Closing keeps the filters of the list behind the sheet.
  const close = useCallback(() => go({}), [go]);
  const closeConfirm = useCallback(() => setConfirm(null), []);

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
      manager,
      open: (id, tab) => go({ notice: id, tab: tab ?? null }),
      openCreate: () => go({ create: "1" }),
      openEdit: (id) => go({ edit: id }),
      confirm: (c) => {
        returnTo.current = document.activeElement as HTMLElement | null;
        setConfirm(c);
      },
      preload,
      announce,
    }),
    [permissions, manager, go, preload, announce],
  );

  const finalFocus = () => returnTo.current;
  const notice = params.get("notice");
  const edit = params.get("edit");
  const create = params.get("create") === "1";
  return (
    <ActionsContext.Provider value={value}>
      {children}
      {notice && !create && !edit ? (
        <DetailSheet
          id={notice}
          tab={params.get("tab")}
          onClose={close}
          finalFocus={finalFocus}
        />
      ) : null}
      {(create || edit) && permissions.create ? (
        <ComposeSheet
          editId={edit}
          dues={params.get("dues")}
          onClose={close}
          finalFocus={finalFocus}
        />
      ) : null}
      {confirm ? (
        <ConfirmDialogs
          confirm={confirm}
          onClose={closeConfirm}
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
