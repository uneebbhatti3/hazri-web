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
import type { SectionView } from "@/lib/mock/classes-shared";

export type ClassBrief = {
  id: string;
  name: string;
  wing: "primary" | "middle" | "secondary";
  order: number;
  sectionCount: number;
};

export type DialogAction =
  | { type: "addClass" }
  | { type: "editClass"; cls: ClassBrief }
  | { type: "deleteClass"; cls: ClassBrief }
  | { type: "addSection"; classId?: string }
  | { type: "editSection"; section: SectionView }
  | { type: "assign"; section: SectionView }
  | { type: "deleteSection"; section: SectionView };

export type Permissions = {
  manageClasses: boolean;
  manageSections: boolean;
  assignTeacher: boolean;
};

// Each dialog is its own chunk. Hovering or focusing a trigger loads it ahead of the click.
const loaders = {
  class: () => import("./dialogs/class-dialog"),
  section: () => import("./dialogs/section-dialog"),
  assign: () => import("./dialogs/assign-dialog"),
  remove: () => import("./dialogs/delete-dialog"),
};
const ClassDialog = dynamic(() => loaders.class().then((m) => m.ClassDialog));
const SectionDialog = dynamic(() =>
  loaders.section().then((m) => m.SectionDialog),
);
const AssignDialog = dynamic(() =>
  loaders.assign().then((m) => m.AssignDialog),
);
const DeleteDialog = dynamic(() =>
  loaders.remove().then((m) => m.DeleteDialog),
);

const CHUNK: Record<DialogAction["type"], keyof typeof loaders> = {
  addClass: "class",
  editClass: "class",
  addSection: "section",
  editSection: "section",
  assign: "assign",
  deleteClass: "remove",
  deleteSection: "remove",
};

type Ctx = {
  permissions: Permissions;
  open: (action: DialogAction, returnTo?: HTMLElement | null) => void;
  preload: (type: DialogAction["type"]) => void;
  /** Shows a short confirmation after a change is saved. */
  announce: (message: string) => void;
};
const ActionsContext = createContext<Ctx | null>(null);

export function useClassesActions() {
  const ctx = useContext(ActionsContext);
  if (!ctx) throw new Error("useClassesActions needs ClassesActionsProvider");
  return ctx;
}

/** Holds the one open dialog for the page and the saved-message, so triggers anywhere can open it. */
export function ClassesActionsProvider({
  permissions,
  children,
}: {
  permissions: Permissions;
  children: React.ReactNode;
}) {
  const [action, setAction] = useState<DialogAction | null>(null);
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
      {action?.type === "addClass" || action?.type === "editClass" ? (
        <ClassDialog action={action} onClose={close} finalFocus={focusBack} />
      ) : null}
      {action?.type === "addSection" || action?.type === "editSection" ? (
        <SectionDialog action={action} onClose={close} finalFocus={focusBack} />
      ) : null}
      {action?.type === "assign" ? (
        <AssignDialog action={action} onClose={close} finalFocus={focusBack} />
      ) : null}
      {action?.type === "deleteClass" || action?.type === "deleteSection" ? (
        <DeleteDialog action={action} onClose={close} finalFocus={focusBack} />
      ) : null}
      <div
        role="status"
        aria-live="polite"
        className="fixed end-4 bottom-4 z-50"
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
