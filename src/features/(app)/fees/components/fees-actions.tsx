"use client";

import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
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
import { usePathname, useRouter } from "@/i18n/navigation";
import {
  PRINT_WARN_AT,
  type ChallanRow,
  type FeesPermission,
} from "@/lib/mock/fees-shared";

import { usePrintDocs } from "../hooks/use-fees";
import type { PrintJob } from "../schemas/fees.schema";
import type { PrintDocs } from "../server/actions";

import { CollectDialog, type StudentHit } from "./collect-dialog";
import {
  AdjustDialog,
  CancelDialog,
  GenerateDialog,
  VoidDialog,
} from "./dialogs";
import { PrintHost } from "./print";

export type Dialog =
  | { type: "collect"; student?: StudentHit; challanId?: string }
  | { type: "adjust"; row: ChallanRow }
  | { type: "cancel"; row: ChallanRow }
  | { type: "void"; number: string }
  | { type: "generate" };

type Actions = {
  can: (permission: FeesPermission) => boolean;
  open: (dialog: Dialog) => void;
  print: (job: PrintJob) => void;
  printing: boolean;
  announce: (message: string) => void;
};

const Context = createContext<Actions | null>(null);

export function useFeesActions() {
  const value = useContext(Context);
  if (!value) throw new Error("useFeesActions needs a FeesActionsProvider");
  return value;
}

/** Params that open a dialog from a link; they are dropped from the URL once it closes. */
const DIALOG_PARAMS = ["collect", "generate"];

/**
 * Owns the dialogs and the print job for a fees page, so any button or row can open them.
 * `initial` is a dialog a link asked for (?collect=1, ?generate=1).
 */
export function FeesActionsProvider({
  permissions,
  initial,
  children,
}: {
  permissions: readonly FeesPermission[];
  initial: Dialog | null;
  children: React.ReactNode;
}) {
  const t = useTranslations("Challans");
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [dialog, setDialog] = useState<Dialog | null>(initial);
  const [message, setMessage] = useState("");
  const [docs, setDocs] = useState<PrintDocs | null>(null);
  const [confirm, setConfirm] = useState<PrintJob | null>(null);
  const printer = usePrintDocs();

  const close = useCallback(() => {
    setDialog(null);
    if (DIALOG_PARAMS.some((k) => params.has(k))) {
      const next = new URLSearchParams(params);
      DIALOG_PARAMS.forEach((k) => next.delete(k));
      next.delete("student");
      const s = next.toString();
      router.replace(s ? `${pathname}?${s}` : pathname, { scroll: false });
    }
  }, [params, pathname, router]);

  const run = useCallback(
    async (job: PrintJob) => {
      const result = await printer.mutateAsync(job);
      if (result.ok) setDocs(result.value);
      else setMessage(t("print.failed"));
    },
    [printer, t],
  );

  const print = useCallback(
    (job: PrintJob) => {
      if (job.kind !== "report" && job.ids.length > PRINT_WARN_AT)
        setConfirm(job);
      else void run(job);
    },
    [run],
  );

  const value = useMemo<Actions>(
    () => ({
      can: (p) => permissions.includes(p),
      open: setDialog,
      print,
      printing: printer.isPending,
      announce: setMessage,
    }),
    [permissions, print, printer.isPending],
  );

  return (
    <Context.Provider value={value}>
      {children}
      <p role="status" className="sr-only">
        {message}
      </p>
      {dialog?.type === "collect" ? (
        <CollectDialog
          seed={dialog.student}
          challanId={dialog.challanId}
          onClose={close}
        />
      ) : null}
      {dialog?.type === "adjust" ? (
        <AdjustDialog row={dialog.row} onClose={close} />
      ) : null}
      {dialog?.type === "cancel" ? (
        <CancelDialog row={dialog.row} onClose={close} />
      ) : null}
      {dialog?.type === "void" ? (
        <VoidDialog number={dialog.number} onClose={close} />
      ) : null}
      {dialog?.type === "generate" ? <GenerateDialog onClose={close} /> : null}
      <AlertDialog
        open={confirm !== null}
        onOpenChange={(open) => !open && setConfirm(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("print.confirmTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("print.confirmBody", {
                count:
                  confirm && confirm.kind !== "report" ? confirm.ids.length : 0,
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("dialog.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (confirm) void run(confirm);
                setConfirm(null);
              }}
            >
              {t("print.confirm")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <PrintHost docs={docs} onDone={() => setDocs(null)} />
    </Context.Provider>
  );
}
