export type EntryKind = "charge" | "payment" | "reversal";

/** Amounts are whole paisa. Charges are positive, payments negative. */
export type LedgerEntry = {
  id: string;
  kind: EntryKind;
  note: "tuition" | "cash" | "wrongAmount" | "reverses" | "corrected";
  date: string;
  paisa: number;
};

export type LedgerRow = LedgerEntry & { balancePaisa: number };

export function withBalances(entries: readonly LedgerEntry[]): LedgerRow[] {
  return entries.reduce<LedgerRow[]>((rows, entry) => {
    const previous = rows.at(-1)?.balancePaisa ?? 0;
    return [...rows, { ...entry, balancePaisa: previous + entry.paisa }];
  }, []);
}
