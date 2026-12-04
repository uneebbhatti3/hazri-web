import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

import { CORRECTION, SAMPLE_ENTRIES } from "../../fixtures/ledger";
import { withBalances } from "../../utils/ledger";

import { useMoney } from "./use-money";

const DOT = {
  charge: "bg-primary",
  payment: "bg-success",
  reversal: "bg-warning",
} as const;

/** A compact ledger: one line per entry, the reversal kept on record. */
export function LedgerRows({ className }: { className?: string }) {
  const t = useTranslations("Ledger");
  const money = useMoney();
  const rows = withBalances([...SAMPLE_ENTRIES, ...CORRECTION]);

  return (
    <ul
      className={cn(
        "bg-background text-foreground shadow-card w-full max-w-xs divide-y rounded-xl border text-sm",
        className,
      )}
    >
      {rows.map((row) => (
        <li
          key={row.id}
          className={cn(
            "flex items-center gap-2.5 px-3.5 py-2.5",
            row.kind === "reversal" && "bg-warning/5",
          )}
        >
          <span
            aria-hidden="true"
            className={cn("size-2 shrink-0 rounded-full", DOT[row.kind])}
          />
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block font-medium">{t(`kinds.${row.kind}`)}</span>
            <span className="text-muted-foreground block truncate text-xs">
              {t(`notes.${row.note}`)}
            </span>
          </span>
          <span className="font-medium tabular-nums">
            <bdi dir="ltr">{money(row.paisa / 100)}</bdi>
          </span>
        </li>
      ))}
    </ul>
  );
}
