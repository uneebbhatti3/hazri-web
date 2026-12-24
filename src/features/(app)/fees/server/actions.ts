"use server";

import { getLocale } from "next-intl/server";

import { requireSession } from "@/features/(app)/auth";
import type { Locale } from "@/i18n/routing";
import * as db from "@/lib/mock/fees";
import { bankForMonth, brandingNow } from "@/lib/mock/school-profile-store";
import type { Bank, SchoolBranding } from "@/lib/mock/school-profile-shared";
import {
  FeesError,
  type ChallanDetail,
  type ChallanRow,
  type FeesResult,
  type ReceiptDetail,
  type ReceiptRow,
} from "@/lib/mock/fees-shared";

import {
  adjustSchema,
  collectSchema,
  printSchema,
  reasonSchema,
  type PrintJob,
} from "../schemas/fees.schema";

import { getActor } from "./actor";

// The API is the real authority; the data layer checks the permission and the parent's own children, standing in for it.

const invalid = (field?: string): FeesResult<never> => ({
  ok: false,
  code: "FEES_AMOUNT_INVALID",
  detail: "invalid",
  field,
});

/** In development a write takes a moment, like a network call. MOCK_LATENCY=0 turns it off. */
async function latency() {
  if (process.env.NODE_ENV !== "development") return;
  const ms = Number(process.env.MOCK_LATENCY ?? 300);
  if (ms > 0) await new Promise((r) => setTimeout(r, ms));
}

async function run<T>(
  fn: () => T,
  { slow = false }: { slow?: boolean } = {},
): Promise<FeesResult<T>> {
  await requireSession((await getLocale()) as Locale);
  if (slow) await latency();
  try {
    return { ok: true, value: fn() };
  } catch (e) {
    if (!(e instanceof FeesError)) throw e;
    return {
      ok: false,
      code: e.code,
      detail: e.detail,
      current: e.extra.current,
      attempted: e.extra.attempted,
      field: e.extra.field,
    };
  }
}

export async function collectAction(
  input: unknown,
): Promise<FeesResult<ReceiptDetail>> {
  const p = collectSchema.safeParse(input);
  if (!p.success) return invalid("amount");
  return run(() => db.collect(getActor(), p.data), { slow: true });
}

export async function voidReceiptAction(
  number: string,
  reason: unknown,
): Promise<FeesResult<ReceiptDetail>> {
  const p = reasonSchema.safeParse(reason);
  if (!p.success)
    return {
      ok: false,
      code: "FEES_REASON_REQUIRED",
      detail: "reason",
      field: "reason",
    };
  return run(() => db.voidReceipt(getActor(), number, p.data), { slow: true });
}

export async function adjustChallanAction(
  id: string,
  input: unknown,
): Promise<FeesResult<ChallanDetail>> {
  const p = adjustSchema.safeParse(input);
  if (!p.success) {
    const field = p.error.issues[0]?.path[0];
    return field === "reason"
      ? {
          ok: false,
          code: "FEES_REASON_REQUIRED",
          detail: "reason",
          field: "reason",
        }
      : invalid("amount");
  }
  return run(() => db.adjustChallan(getActor(), id, p.data), { slow: true });
}

export async function cancelChallanAction(
  id: string,
  reason: unknown,
): Promise<FeesResult<{ id: string }>> {
  const p = reasonSchema.safeParse(reason);
  if (!p.success)
    return {
      ok: false,
      code: "FEES_REASON_REQUIRED",
      detail: "reason",
      field: "reason",
    };
  return run(() => db.cancelChallan(getActor(), id, p.data), { slow: true });
}

export async function generateChallansAction(): Promise<
  FeesResult<ReturnType<typeof db.generateChallans>>
> {
  return run(() => db.generateChallans(getActor()), { slow: true });
}

export async function searchStudentsAction(
  q: string,
): Promise<FeesResult<ReturnType<typeof db.searchStudents>>> {
  return run(() => db.searchStudents(getActor(), q.slice(0, 60)));
}

export async function openChallansAction(
  studentIds: string[],
): Promise<FeesResult<ChallanRow[]>> {
  return run(() => db.openChallans(getActor(), studentIds.slice(0, 5)));
}

export type PrintDocs = { school: SchoolBranding } & (
  | {
      kind: "challans";
      docs: ChallanDetail[];
      /** The bank details each challan month prints. Taken from the challan header, not from the school profile's permissioned sections. */
      banks: Record<string, Bank | null>;
    }
  | { kind: "receipts"; docs: ReceiptDetail[] }
  | {
      kind: "report";
      report: ReturnType<typeof db.dailyReport>;
      rows: ReceiptRow[];
    }
);

/** Everything a print job needs, in one round trip. */
export async function printAction(
  job: PrintJob,
): Promise<FeesResult<PrintDocs>> {
  const p = printSchema.safeParse(job);
  if (!p.success) return invalid();
  const job2 = p.data;
  return run<PrintDocs>(() => {
    const actor = getActor();
    const school = brandingNow();
    // The data layer has already checked fees.view and the other fees keys for this job.
    if (job2.kind === "challans") {
      const docs = db.printChallans(actor, job2.ids);
      const banks = Object.fromEntries(
        [...new Set(docs.map((d) => d.month))].map((m) => [m, bankForMonth(m)]),
      );
      return { school, kind: "challans", docs, banks };
    }
    if (job2.kind === "receipts")
      return {
        school,
        kind: "receipts",
        docs: db.printReceipts(actor, job2.ids),
      };
    const report = db.dailyReport(actor, job2.date);
    return { school, kind: "report", report, rows: report.rows };
  });
}
