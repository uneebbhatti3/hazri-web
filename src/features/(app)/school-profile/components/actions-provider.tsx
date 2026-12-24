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
import type { SectionId } from "@/lib/mock/school-profile-shared";

import { parseEdit } from "../lib/params";

// The forms are one chunk, loaded when a trigger is hovered or focused, ahead of the click.
const loader = () => import("./forms/edit-forms");
const EditForms = dynamic(() => loader().then((m) => m.EditForms));

type Ctx = {
  editable: Record<SectionId, boolean>;
  edit: (section: SectionId) => void;
  preload: () => void;
};
const ActionsContext = createContext<Ctx | null>(null);

export function useSchoolActions() {
  const ctx = useContext(ActionsContext);
  if (!ctx) throw new Error("useSchoolActions needs SchoolActionsProvider");
  return ctx;
}
const Announce = createContext<(message: string) => void>(() => {});
export const useAnnounce = () => useContext(Announce);

/** Holds the open form, which lives in the URL as ?edit=<section>, and the saved message. */
export function SchoolActionsProvider({
  editable,
  currentYear,
  children,
}: {
  editable: Record<SectionId, boolean>;
  currentYear: number;
  children: React.ReactNode;
}) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [message, setMessage] = useState<string | null>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const open = parseEdit(params.get("edit") ?? undefined);

  const go = useCallback(
    (section: SectionId | null) => {
      if (section) returnTo.current = document.activeElement as HTMLElement;
      const q = new URLSearchParams(params.toString());
      if (section) q.set("edit", section);
      else q.delete("edit");
      const text = q.toString();
      router.replace(text ? `${pathname}?${text}` : pathname, {
        scroll: false,
      });
    },
    [params, pathname, router],
  );
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 4000);
    return () => clearTimeout(timer);
  }, [message]);

  const value = useMemo<Ctx>(
    () => ({
      editable,
      edit: (s) => go(s),
      preload: () => void loader(),
    }),
    [editable, go],
  );
  return (
    <ActionsContext.Provider value={value}>
      <Announce.Provider value={setMessage}>
        {children}
        {open && editable[open] ? (
          <EditForms
            section={open}
            currentYear={currentYear}
            onClose={() => go(null)}
            finalFocus={() => returnTo.current}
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
      </Announce.Provider>
    </ActionsContext.Provider>
  );
}
