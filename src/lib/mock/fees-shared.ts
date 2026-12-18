// Types and constants for the fees mock, safe to import in the browser.
// Amounts that leave the fees client are whole rupees (`amountRupees`); the school model keeps paisa.
// No imports: node:test runs this file directly.

export type Rupees = number & { readonly __unit: "rupees" };

/** The only place paisa becomes rupees, and back. */
export const toRupees = (paisa: number) => Math.round(paisa / 100) as Rupees;
export const toPaisa = (rupees: number) => Math.round(rupees) * 100;

/** Printing more than this many documents at once asks for confirmation. */
export const PRINT_WARN_AT = 100;
/** A void, cancel or adjustment needs a reason at least this long. */
export const REASON_MIN = 5;

export const METHODS = ["cash", "bank", "wallet"] as const;
export type Method = (typeof METHODS)[number];

export const CHALLAN_STATUSES = [
  "paid",
  "partial",
  "unpaid",
  "overdue",
] as const;
export type ChallanStatus = (typeof CHALLAN_STATUSES)[number];

export const BUCKETS = ["0-30", "31-60", "61-90", "90+"] as const;
export type Bucket = (typeof BUCKETS)[number];

export const CHALLAN_SORTS = [
  "student",
  "section",
  "amount",
  "balance",
  "due",
  "status",
] as const;
export const RECEIPT_SORTS = [
  "number",
  "paidAt",
  "student",
  "amount",
  "method",
] as const;
export const PAGE_SIZES = [25, 50, 100] as const;
export const RANGES = ["today", "week", "month", "year", "custom"] as const;
export type Range = (typeof RANGES)[number];

export type Actor = {
  role: "owner" | "principal" | "teacher" | "accountant" | "student" | "parent";
  /** The staff member recording a payment. */
  staffId: string;
  /** For a parent: the students they may see. Null means everyone. */
  studentIds: readonly string[] | null;
  /** Permission check, supplied by the caller (the server action). */
  can: (permission: FeesPermission) => boolean;
};

export const FEES_PERMISSIONS = [
  "fees.view",
  "fees.collect",
  "fees.remind",
  "fees.generate_challans",
  "fees.adjust",
  "fees.cancel_challan",
  "fees.void_receipt",
  "fees.view_staff_breakdown",
  "fees.export",
] as const;
export type FeesPermission = (typeof FEES_PERMISSIONS)[number];

export const FEES_ERRORS = {
  FEES_FORBIDDEN: 403,
  FEES_NOT_FOUND: 404,
  FEES_BALANCE_CHANGED: 409,
  FEES_OVERPAYMENT: 422,
  FEES_REFERENCE_REQUIRED: 422,
  FEES_AMOUNT_INVALID: 422,
  FEES_ALREADY_VOIDED: 409,
  FEES_HAS_PAYMENTS: 409,
  FEES_REASON_REQUIRED: 422,
  FEES_ADJUST_BELOW_PAID: 422,
  FEES_KEY_REUSED: 409,
} as const;
export type FeesErrorCode = keyof typeof FEES_ERRORS;

/** A failed fees call. A failed call changes nothing (`sideEffects` is always "none"). */
export class FeesError extends Error {
  readonly code: FeesErrorCode;
  readonly detail: string;
  readonly extra: {
    field?: string;
    current?: number;
    attempted?: number;
    permission?: FeesPermission;
    role?: string;
  };
  readonly status: number;
  readonly sideEffects = "none" as const;
  constructor(
    code: FeesErrorCode,
    detail: string,
    extra: FeesError["extra"] = {},
  ) {
    super(`${code}: ${detail}`);
    this.name = "FeesError";
    this.code = code;
    this.detail = detail;
    this.extra = extra;
    this.status = FEES_ERRORS[code];
  }
  get retryable() {
    return this.code === "FEES_BALANCE_CHANGED";
  }
}

export type ChallanLine = { id: string; amountRupees: Rupees };

export type ChallanPayment = {
  receipt: string;
  amountRupees: Rupees;
  method: Method;
  paidAt: string;
  status: "valid" | "voided";
};

export type ChallanRow = {
  id: string;
  number: string;
  studentId: string;
  student: string;
  roll: string;
  sectionId: string;
  section: string;
  grade: number;
  guardianPhone: string;
  /** `YYYY-MM` */
  month: string;
  dueOn: string;
  amountRupees: Rupees;
  paidRupees: Rupees;
  balanceRupees: Rupees;
  status: ChallanStatus;
  overdueDays: number;
};

export type ChallanDetail = ChallanRow & {
  lines: {
    id: string;
    kind: "head" | "concession" | "discount" | "fine";
    amountRupees: Rupees;
    reason?: string;
  }[];
  payments: ChallanPayment[];
  history: AuditEvent[];
  siblings: { studentId: string; student: string; section: string }[];
};

export type ReceiptRow = {
  number: string;
  paidAt: string;
  method: Method;
  reference: string | null;
  by: string;
  status: "valid" | "voided";
  amountRupees: Rupees;
  /** The first student on the receipt, and how many more share it. */
  student: string;
  studentId: string;
  section: string;
  more: number;
};

export type ReceiptDetail = ReceiptRow & {
  allocations: {
    challanId: string;
    challanNumber: string;
    studentId: string;
    student: string;
    section: string;
    month: string;
    amountRupees: Rupees;
  }[];
  voided: { reason: string; at: string; by: string } | null;
};

export type AuditEvent = {
  at: string;
  by: string;
  action: "collect" | "void" | "adjust" | "cancel" | "generate";
  target: string;
  detail: string;
};

export type ChallanFilters = {
  /** `YYYY-MM` or "all". */
  month: string;
  section: string;
  grade: string;
  status: "all" | ChallanStatus;
  bucket: "all" | Bucket;
  student: string;
  q: string;
  sort: (typeof CHALLAN_SORTS)[number];
  dir: "asc" | "desc";
  page: number;
  pageSize: (typeof PAGE_SIZES)[number];
};

export type ReceiptFilters = {
  range: Range;
  from: string;
  to: string;
  method: "all" | Method;
  by: string;
  status: "all" | "valid" | "voided";
  student: string;
  q: string;
  sort: (typeof RECEIPT_SORTS)[number];
  dir: "asc" | "desc";
  page: number;
  pageSize: (typeof PAGE_SIZES)[number];
};

export type Page<T> = {
  rows: T[];
  /** Rows matching the filters, across all pages. */
  total: number;
  page: number;
  pages: number;
  /** Every matching id, for "select all N matching". */
  ids: string[];
};

export type CollectInput = {
  /** Generated when the dialog opens, so a double submit records one receipt. */
  idempotencyKey: string;
  challanIds: string[];
  amountRupees: number;
  method: Method;
  reference?: string;
  /** What the person saw: challan id to balance in rupees. A change since then is rejected. */
  expected: Record<string, number>;
};

export type FeesResult<T> =
  | { ok: true; value: T }
  | {
      ok: false;
      code: FeesErrorCode;
      detail: string;
      current?: number;
      attempted?: number;
      field?: string;
    };
