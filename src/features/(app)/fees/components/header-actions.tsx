"use client";

import { FilePlus2, Printer, Wallet } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

import { useFeesActions } from "./fees-actions";

/** The page-level actions, each shown only to a role that may use it. */
export function HeaderActions({
  generate = false,
  reportDate,
}: {
  generate?: boolean;
  /** When set, the page offers the daily collection report for this day. */
  reportDate?: string;
}) {
  const t = useTranslations("Challans.actions");
  const { can, open, print, printing } = useFeesActions();
  return (
    <div className="flex flex-wrap gap-2">
      {generate && can("fees.generate_challans") ? (
        <Button variant="outline" onClick={() => open({ type: "generate" })}>
          <FilePlus2 aria-hidden="true" />
          {t("generate")}
        </Button>
      ) : null}
      {reportDate && can("fees.export") ? (
        <Button
          variant="outline"
          disabled={printing}
          onClick={() => print({ kind: "report", date: reportDate })}
        >
          <Printer aria-hidden="true" />
          {t("report")}
        </Button>
      ) : null}
      {can("fees.collect") ? (
        <Button onClick={() => open({ type: "collect" })}>
          <Wallet aria-hidden="true" />
          {t("collect")}
        </Button>
      ) : null}
    </div>
  );
}
