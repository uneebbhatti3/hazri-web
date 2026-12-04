import type { LedgerEntry } from "../utils/ledger";

/** Fictional sample ledger: the third line was typed with the wrong amount. */
export const SAMPLE_ENTRIES: readonly LedgerEntry[] = [
  {
    id: "e1",
    kind: "charge",
    note: "tuition",
    date: "2026-04-01",
    paisa: 850000,
  },
  {
    id: "e2",
    kind: "payment",
    note: "cash",
    date: "2026-04-05",
    paisa: -400000,
  },
  {
    id: "e3",
    kind: "payment",
    note: "wrongAmount",
    date: "2026-04-09",
    paisa: -350000,
  },
];

export const CORRECTION: readonly LedgerEntry[] = [
  {
    id: "e4",
    kind: "reversal",
    note: "reverses",
    date: "2026-04-10",
    paisa: 350000,
  },
  {
    id: "e5",
    kind: "payment",
    note: "corrected",
    date: "2026-04-10",
    paisa: -250000,
  },
];
