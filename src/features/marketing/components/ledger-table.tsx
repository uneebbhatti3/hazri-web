"use client";

import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { CORRECTION, SAMPLE_ENTRIES } from "../fixtures/ledger";
import { withBalances } from "../utils/ledger";

const CELL = "px-3 py-3 first:ps-4 last:pe-4";

export function LedgerTable({
  interactive = false,
}: {
  /** Without it the finished history is shown, with no controls. */
  interactive?: boolean;
}) {
  const t = useTranslations("Ledger");
  const format = useFormatter();
  const reduceMotion = useReducedMotion();
  const [fixed, setFixed] = useState(false);

  const rows = withBalances(
    fixed || !interactive ? [...SAMPLE_ENTRIES, ...CORRECTION] : SAMPLE_ENTRIES,
  );
  const balance = rows.at(-1)?.balancePaisa ?? 0;
  // Integer paisa in, whole rupees out. The sample has no part rupees.
  const money = (paisa: number) =>
    t("money", { amount: format.number(Math.trunc(paisa / 100)) });

  return (
    <div className="w-full min-w-0">
      <div
        role="region"
        aria-label={t("caption")}
        tabIndex={0}
        className="bg-background overflow-x-auto rounded-xl border"
      >
        <table className="w-full min-w-[30rem] border-collapse text-sm [&:lang(ur)]:text-base">
          <caption className="border-b p-4 text-start text-base font-semibold">
            {t("caption")}
          </caption>
          <thead>
            <tr className="bg-muted text-muted-foreground border-b text-xs">
              <th scope="col" className={cn(CELL, "text-start font-medium")}>
                {t("entry")}
              </th>
              <th scope="col" className={cn(CELL, "text-start font-medium")}>
                {t("date")}
              </th>
              <th scope="col" className={cn(CELL, "text-end font-medium")}>
                {t("amount")}
              </th>
              <th scope="col" className={cn(CELL, "text-end font-medium")}>
                {t("balance")}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => {
              const appended = index >= SAMPLE_ENTRIES.length;
              return (
                <m.tr
                  key={row.id}
                  initial={
                    interactive && appended && !reduceMotion
                      ? { opacity: 0, y: -8 }
                      : false
                  }
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.3,
                    delay: (index - SAMPLE_ENTRIES.length) * 0.25,
                  }}
                  className={cn(
                    "border-b last:border-b-0",
                    row.kind === "reversal" && "bg-warning/5",
                  )}
                >
                  <th
                    scope="row"
                    className={cn(CELL, "text-start font-medium")}
                  >
                    <span
                      className={cn(
                        "me-2 inline-block size-2 rounded-full align-middle",
                        row.kind === "charge" && "bg-primary",
                        row.kind === "payment" && "bg-success",
                        row.kind === "reversal" && "bg-warning",
                      )}
                      aria-hidden="true"
                    />
                    {t(`kinds.${row.kind}`)}
                    <span className="text-muted-foreground block font-normal">
                      {t(`notes.${row.note}`)}
                    </span>
                  </th>
                  <td className={cn(CELL, "whitespace-nowrap")}>
                    {format.dateTime(new Date(row.date), {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      timeZone: "UTC",
                    })}
                  </td>
                  <td
                    className={cn(
                      CELL,
                      "text-end whitespace-nowrap tabular-nums",
                    )}
                  >
                    <bdi dir="ltr">
                      {row.paisa > 0 ? "+" : "−"} {money(Math.abs(row.paisa))}
                    </bdi>
                  </td>
                  <td
                    className={cn(
                      CELL,
                      "text-end font-semibold whitespace-nowrap tabular-nums",
                    )}
                  >
                    <bdi dir="ltr">{money(row.balancePaisa)}</bdi>
                  </td>
                </m.tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {interactive ? (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button
            size="touch"
            aria-disabled={fixed}
            className="aria-disabled:opacity-50"
            onClick={() => setFixed(true)}
          >
            {t("fix")}
          </Button>
          <Button variant="ghost" size="touch" onClick={() => setFixed(false)}>
            {t("reset")}
          </Button>
          <p aria-live="polite" className="font-medium">
            {fixed ? t("announce", { balance: money(balance) }) : ""}
          </p>
        </div>
      ) : null}
    </div>
  );
}
