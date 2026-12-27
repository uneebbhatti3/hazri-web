"use client";

import { Printer, TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { usePathname, useRouter } from "@/i18n/navigation";

import { useReportCard } from "../hooks/use-exams";

import { useErrorText, useExamsActions } from "./exams-actions";
import { ReportCardDocument } from "./report-card";

/** A report card in a side sheet, opened by ?card=<student>. Loaded on first use. */
export default function CardSheet({
  examId,
  pupilId,
}: {
  examId: string;
  pupilId: string;
}) {
  const t = useTranslations("Exams.card");
  const errorText = useErrorText();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { can, print, printing } = useExamsActions();
  const card = useReportCard(examId, pupilId, true);

  function close() {
    const next = new URLSearchParams(params);
    next.delete("card");
    const s = next.toString();
    router.replace(s ? `${pathname}?${s}` : pathname, { scroll: false });
  }

  const value = card.data?.ok ? card.data.value : null;
  // A provisional card is for the office; a published one may be printed by anyone who can print cards or owns it.
  const mayPrint =
    value && (can("exams.print_report_cards") || can("exams.view_own_result"));

  return (
    <Sheet open onOpenChange={(open) => !open && close()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-2xl">
        <SheetHeader>
          <SheetTitle>{t("title")}</SheetTitle>
          <SheetDescription>
            {value ? value.pupil.name : t("loading")}
          </SheetDescription>
        </SheetHeader>
        <div className="grid gap-4 p-4">
          {card.isPending ? (
            <div className="grid gap-3" aria-busy="true">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-48 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          ) : null}
          {card.data && !card.data.ok ? (
            <div role="alert" className="flex items-start gap-2 text-sm">
              <TriangleAlert
                aria-hidden="true"
                className="text-danger mt-0.5 size-4 shrink-0"
              />
              <p>{errorText(card.data.code, card.data.count)}</p>
            </div>
          ) : null}
          {card.isError ? (
            <div role="alert" className="grid gap-2 text-sm">
              <p>{t("failed")}</p>
              <Button variant="outline" onClick={() => void card.refetch()}>
                {t("retry")}
              </Button>
            </div>
          ) : null}
          {value ? (
            <>
              <ReportCardDocument card={value} />
              {mayPrint ? (
                <Button
                  className="justify-self-start"
                  disabled={printing}
                  onClick={() =>
                    print({ kind: "cards", examId, pupilId: value.pupil.id })
                  }
                >
                  <Printer aria-hidden="true" />
                  {t("print")}
                </Button>
              ) : null}
            </>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}
