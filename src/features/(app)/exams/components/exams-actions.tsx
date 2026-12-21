"use client";

import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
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
  type Exam,
  type ExamsErrorCode,
  type ExamsPermission,
  type Paper,
} from "@/lib/mock/exams-shared";

import { usePrintDocs } from "../hooks/use-exams";
import type { PrintJob } from "../schemas/exams.schema";
import type { PrintDocs } from "../server/actions";

import {
  DeleteDialog,
  PaperDialog,
  PublishDialog,
  RemarkDialog,
  UnpublishDialog,
} from "./dialogs";

// The heavy parts load when first used: the create sheet and the print layouts.
const ExamSheet = dynamic(() => import("./exam-sheet"), { ssr: false });
const PrintHost = dynamic(() => import("./print"), { ssr: false });

export type Dialog =
  | { type: "exam"; exam?: Exam }
  | {
      type: "paper";
      exam: Exam;
      grade: number;
      subjects: string[];
      paper?: Paper;
    }
  | { type: "publish"; exam: Exam }
  | { type: "unpublish"; exam: Exam }
  | { type: "delete"; exam: Exam; leave: boolean }
  | {
      type: "remark";
      examId: string;
      pupilId: string;
      name: string;
      text: string;
    };

type Actions = {
  can: (permission: ExamsPermission) => boolean;
  open: (dialog: Dialog) => void;
  print: (job: PrintJob, pages?: number) => void;
  printing: boolean;
  announce: (message: string) => void;
};

const Context = createContext<Actions | null>(null);

export function useExamsActions() {
  const value = useContext(Context);
  if (!value) throw new Error("useExamsActions needs an ExamsActionsProvider");
  return value;
}

/** The message for a refused call, from the "Exams.errors" namespace. */
export function useErrorText() {
  const t = useTranslations("Exams.errors");
  return (code: ExamsErrorCode, count?: number) =>
    t(code, { count: count ?? 0 });
}

/**
 * Owns the dialogs and the print job for the exams pages, so any button or row can open them.
 * `createFromLink` opens the create sheet for ?create=1.
 */
export function ExamsActionsProvider({
  permissions,
  createFromLink = false,
  children,
}: {
  permissions: readonly ExamsPermission[];
  createFromLink?: boolean;
  children: React.ReactNode;
}) {
  const t = useTranslations("Exams");
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [dialog, setDialog] = useState<Dialog | null>(
    createFromLink ? { type: "exam" } : null,
  );
  const [message, setMessage] = useState("");
  const [docs, setDocs] = useState<PrintDocs | null>(null);
  const [confirm, setConfirm] = useState<{
    job: PrintJob;
    pages: number;
  } | null>(null);
  const printer = usePrintDocs();

  const close = useCallback(() => {
    setDialog(null);
    if (params.has("create")) {
      const next = new URLSearchParams(params);
      next.delete("create");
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
    (job: PrintJob, pages = 1) => {
      if (pages > PRINT_WARN_AT) setConfirm({ job, pages });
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
      {dialog?.type === "exam" ? (
        <ExamSheet exam={dialog.exam} onClose={close} />
      ) : null}
      {dialog?.type === "paper" ? (
        <PaperDialog
          exam={dialog.exam}
          grade={dialog.grade}
          subjects={dialog.subjects}
          paper={dialog.paper}
          onClose={close}
        />
      ) : null}
      {dialog?.type === "publish" ? (
        <PublishDialog exam={dialog.exam} onClose={close} />
      ) : null}
      {dialog?.type === "unpublish" ? (
        <UnpublishDialog exam={dialog.exam} onClose={close} />
      ) : null}
      {dialog?.type === "delete" ? (
        <DeleteDialog exam={dialog.exam} leave={dialog.leave} onClose={close} />
      ) : null}
      {dialog?.type === "remark" ? (
        <RemarkDialog
          examId={dialog.examId}
          pupilId={dialog.pupilId}
          name={dialog.name}
          text={dialog.text}
          onClose={close}
        />
      ) : null}
      <AlertDialog
        open={confirm !== null}
        onOpenChange={(open) => !open && setConfirm(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("print.confirmTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("print.confirmBody", { count: confirm?.pages ?? 0 })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("dialog.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (confirm) void run(confirm.job);
                setConfirm(null);
              }}
            >
              {t("print.confirm")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {docs ? <PrintHost docs={docs} onDone={() => setDocs(null)} /> : null}
    </Context.Provider>
  );
}
