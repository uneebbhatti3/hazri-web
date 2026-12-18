# Mock contract: fees (challans and receipts)

The Challans (`/challans`) and Receipts (`/receipts`) pages read and write through the mock client in `src/lib/mock/fees.ts`. Types and constants the browser needs are in `src/lib/mock/fees-shared.ts`. The hazri-api slice replaces the client; the pages only talk to `features/(app)/fees/services/fees.service.ts`.

There is no `/fees` page. "Fees" in the sidebar is a heading over the two links.

The fees data sits on the same invoices as the owner dashboard, Classes and Students (`src/lib/mock/school.ts`). Fees never keeps a second copy: a payment edits `getSchool().invoices`, so every other page shows it after the next render. `src/lib/mock/fees.test.ts` fails if the figures stop reconciling.

## Figures that must hold

| Figure                                       | Value                                                          |
| -------------------------------------------- | -------------------------------------------------------------- |
| December billed, collected, outstanding      | Rs 2,098,300, Rs 1,067,700 (51%), Rs 1,030,600                 |
| Sections with challans                       | 18 of 20 (9-B and 10-A have none)                              |
| Students owing                               | 557 owing Rs 1,572,900                                         |
| Aging buckets (0-30, 31-60, 61-90, 90+ days) | 407, 94, 15, 41 students; Rs 769,700, 355,100, 82,700, 365,400 |
| Academic year                                | Rs 19,447,800 collected, 92.5% of billed                       |
| Receipts                                     | latest 26-09984 to 26-09989, next 26-09990, no gaps            |
| Who takes payments                           | only staff who are present today; nobody absent or on leave    |

## Money

Amounts are whole rupees. The school model stores paisa, and the fees client is the only place that converts: `toRupees` and `toPaisa` in `fees-shared.ts`. Every amount field the client returns or accepts is named `amountRupees` (or `paidRupees`, `balanceRupees`) and typed `Rupees`. A real API should send rupees as integers, or paisa under a `...Paisa` name, never both under one name.

## IDs

- Challan: `ch-<studentId>-<monthIndex>` (month index 0 is April). A challan is every invoice row of one student and month.
- Challan number (printed): `CH-<yymm>-<student index>`.
- Receipt: `26-NNNNN`, sequential, never reused. A voided receipt keeps its number.

A part payment splits the invoice row into a paid row and the unpaid balance, so the dashboard, Classes and Students need no change.

## Reads

All take the acting user. Failures are `FeesError`s (below).

| Method                                | Returns                                                                                             |
| ------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `listChallans(actor, filters)`        | `Page<ChallanRow>`: `rows`, `total`, `page`, `pages`, `ids` (every matching id, for "select all N") |
| `challanDetail(actor, id)`            | `ChallanDetail`: lines (heads, concession, discounts, fines), payments, history, siblings           |
| `challanSummary(actor, month)`        | billed, collected, outstanding, percent, sections with and without challans, students owing, aging  |
| `challanMonths()`, `sectionOptions()` | month keys newest first, sections for the pickers                                                   |
| `searchStudents(actor, q)`            | up to 8 students by name, roll number or guardian phone, with what each owes                        |
| `studentById(actor, id)`              | one student as the collect dialog shows them                                                        |
| `openChallans(actor, studentIds)`     | challans with a balance for those students and any sibling with the same guardian, oldest first     |
| `listReceipts(actor, filters)`        | `Page<ReceiptRow>` plus `totalRupees` of the valid receipts matching                                |
| `receiptByNumber(actor, number)`      | `ReceiptDetail` with its allocations and, if void, who voided it and why                            |
| `receiptSummary(actor, date)`         | count, total, by method, and by staff member (only with `fees.view_staff_breakdown`)                |
| `dailyReport(actor, date)`            | the day's receipts, totals by method (needs `fees.export`)                                          |

Challan filters: `month` (`YYYY-MM` or `all`), `section`, `grade`, `status` (`paid`, `partial`, `unpaid`, `overdue`), `bucket` (`0-30`, `31-60`, `61-90`, `90+`: students whose longest-overdue invoice falls in that range), `student`, `q`, `sort` (`student`, `section`, `amount`, `balance`, `due`, `status`), `dir`, `page`, `pageSize` (25, 50, 100).

Receipt filters: `range` (`today`, `week`, `month`, `year`, `custom` with `from` and `to`), `method`, `by` (staff id), `status` (`valid`, `voided`), `student`, `q`, `sort` (`number`, `paidAt`, `student`, `amount`, `method`), `dir`, `page`, `pageSize`.

### Example: a challan row

```json
{
  "id": "ch-s-0042-8",
  "number": "CH-2612-0042",
  "studentId": "s-0042",
  "student": "Hamza Qureshi",
  "section": "5-A",
  "month": "2026-12",
  "dueOn": "2026-12-10",
  "amountRupees": 1900,
  "paidRupees": 0,
  "balanceRupees": 1900,
  "status": "overdue",
  "overdueDays": 2
}
```

## Writes

Each write checks the permission, and for a parent that the student is their own child. A failed write changes nothing (`sideEffects: "none"`).

### `collect(actor, input)` needs `fees.collect`

```json
{
  "idempotencyKey": "6f0c0f4e-6a67-4e43-9d3f-5f7a0a9c7e11",
  "challanIds": ["ch-s-0042-8", "ch-s-0043-8"],
  "amountRupees": 2500,
  "method": "bank",
  "reference": "TRX20481133",
  "expected": { "ch-s-0042-8": 1900, "ch-s-0043-8": 1900 }
}
```

Returns the `ReceiptDetail` with one allocation per challan the money reached. Rules:

- The amount is applied to the oldest challan first (by due date). It is never clamped: an amount above the total owed is `FEES_OVERPAYMENT`.
- `expected` is the balance the person saw for each challan. If any differs from the current balance the call fails with `FEES_BALANCE_CHANGED` and the current balance in `current`. The page reloads the balances and keeps what was typed.
- A bank or wallet payment needs a `reference`.
- A new receipt is never dated before the one before it.

### Idempotency

The page makes a key when the collect dialog opens and reuses it for every press of Collect. The same key with the same payload returns the receipt already created and creates nothing. The same key with a different payload is `FEES_KEY_REUSED`. A failed call does not use up the key. A real API must store keys with the receipt, in the same transaction.

### Other writes

| Method                                                   | Needs                    | Notes                                                                                                                                           |
| -------------------------------------------------------- | ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `voidReceipt(actor, number, reason)`                     | `fees.void_receipt`      | Returns the balances. The number stays on record. `FEES_ALREADY_VOIDED` if repeated. The accountant role cannot do this.                        |
| `adjustChallan(actor, id, {kind, amountRupees, reason})` | `fees.adjust`            | `kind` is `discount` or `fine`. A discount larger than the unpaid amount is `FEES_ADJUST_BELOW_PAID`.                                           |
| `cancelChallan(actor, id, reason)`                       | `fees.cancel_challan`    | Only with no payments on it (`FEES_HAS_PAYMENTS`).                                                                                              |
| `generateChallans(actor)`                                | `fees.generate_challans` | Creates the current month's challans for sections with none. Returns `created` and `skipped` with the reason. Running it again creates nothing. |

A reason is at least 5 characters (`REASON_MIN`), else `FEES_REASON_REQUIRED`. Every write adds an audit event (`at`, `by`, `action`, `target`, `detail`) that shows in the challan's history.

## Errors

A `FeesError` carries `code`, the HTTP-style `status`, `detail`, optional `field`, `current`, `attempted`, `sideEffects: "none"` and `retryable`. Only `FEES_BALANCE_CHANGED` is retryable.

| Code                      | Status | When                                                              |
| ------------------------- | ------ | ----------------------------------------------------------------- |
| `FEES_FORBIDDEN`          | 403    | The role lacks the permission, or a parent asks for another child |
| `FEES_NOT_FOUND`          | 404    | No such challan, receipt or student (or not visible to the actor) |
| `FEES_BALANCE_CHANGED`    | 409    | `expected` no longer matches                                      |
| `FEES_OVERPAYMENT`        | 422    | Amount above the total owed                                       |
| `FEES_REFERENCE_REQUIRED` | 422    | Bank or wallet payment without a reference                        |
| `FEES_AMOUNT_INVALID`     | 422    | Not a whole number of rupees above zero                           |
| `FEES_ALREADY_VOIDED`     | 409    | The receipt is already void                                       |
| `FEES_HAS_PAYMENTS`       | 409    | Cancel on a challan that has payments                             |
| `FEES_REASON_REQUIRED`    | 422    | Reason shorter than 5 characters                                  |
| `FEES_ADJUST_BELOW_PAID`  | 422    | Discount larger than the unpaid amount                            |
| `FEES_KEY_REUSED`         | 409    | Same idempotency key, different payload                           |

Responses from the server actions are `{ ok: true, value }` or `{ ok: false, code, detail, current?, attempted?, field? }`. A real API should add a `traceId` to every error; the field is reserved and the mock does not send it.

## Permissions

| Key                         | Owner | Accountant | Parent            |
| --------------------------- | ----- | ---------- | ----------------- |
| `fees.view`                 | yes   | yes        | yes, own children |
| `fees.collect`              | yes   | yes        | no                |
| `fees.generate_challans`    | yes   | yes        | no                |
| `fees.adjust`               | yes   | yes        | no                |
| `fees.cancel_challan`       | yes   | yes        | no                |
| `fees.export`               | yes   | yes        | no                |
| `fees.void_receipt`         | yes   | no         | no                |
| `fees.view_staff_breakdown` | yes   | no         | no                |
| `fees.remind`               | yes   | yes        | no                |

The principal, teacher and student have no Fees pages. The page hides what a role can never do, and the data layer refuses it as well. The real API must enforce authorization, parent scoping (own children only) and audit on every call; the web app only decides what to show.

## Printing

Printing uses print styles only; there is no PDF library. A server action returns the documents and the page renders them into `#print-root`, then opens the browser's print dialog. `@media print` hides the rest of the page.

- Challan: A4 landscape, three copies (bank, school, family).
- Receipt: A4, two copies (family, school); a void receipt is marked.
- Daily collection report: receipts, totals by method, and signature lines.
- More than 100 documents asks for confirmation (`PRINT_WARN_AT`).
- Print follows the active language, including right to left.

## Development switches

All of these are ignored outside `NODE_ENV=development`.

| Switch                                                             | Effect                                                    | Command                                                  |
| ------------------------------------------------------------------ | --------------------------------------------------------- | -------------------------------------------------------- |
| `MOCK_ROLE=owner\|accountant\|parent\|principal\|teacher\|student` | Shows the app as that role                                | `$env:MOCK_ROLE="accountant"; npx next dev -p 3101`      |
| `MOCK_LATENCY=<ms>`                                                | Delay on reads and writes. 300 by default, 0 turns it off | `$env:MOCK_LATENCY="0"; npx next dev -p 3101`            |
| `MOCK_SCENARIO=loading\|error\|empty`                              | Puts every part of the page in that state                 | `$env:MOCK_SCENARIO="error"; npx next dev -p 3101`       |
| `MOCK_NOW=2026-12-14T08:15`                                        | Moves the mock clock (receipt times, "today")             | `$env:MOCK_NOW="2026-12-14T08:15"; npx next dev -p 3101` |

There is no randomness: the seed is fixed, so the same figures come back on every start. Changes live in memory and reset when the server restarts.

The 5,000-student stress case is a test (`fees.test.ts`): it adds 5,000 temporary students to a fresh school and discards it.

## Notes for the real API

- Receipt numbers need a gap-free sequence taken inside the same transaction as the receipt. A database sequence that rolls back leaves gaps.
- Collecting must lock the challans it touches and compare `expected` inside that lock.
- Voiding keeps the receipt row; only its allocations stop counting.
- Nothing here sends WhatsApp or SMS. `fees.remind` is reserved.

## Where this differs from the original brief

- The branch had no fees pages, so `/challans` and `/receipts` were built from nothing.
- The brief says whole rupees; the school model keeps paisa. The client converts at one place and exposes rupees.
- The route group is `(app)/(shell)`.
- `fees.challans` was renamed `fees.generate_challans`, and the list now has nine keys (`fees.remind` was kept).
- `src/proxy.ts` has no route allowlist (it is only a matcher), so it was not touched.
- The principal loses the fee permissions it had.
- Seeded family receipts, seeded voids and seeded part payments were left out. Payments that cover several challans, part payments and voids all work through the writes.
