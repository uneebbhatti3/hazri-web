// Challans and receipts, layered on the school's invoices. The invoice rows in school.ts stay the one source of
// every fee figure, so the dashboard, Classes and Students agree with these pages after any change here.
//
// A challan is every invoice row of one student and month. A part payment splits the row in two (the paid part
// and the balance), so no consumer of the invoices needs to know about part payments.
// Amounts leave this file as whole rupees; the invoices keep paisa (see fees-shared.ts).
// No path aliases: node:test runs this file directly.

import { now } from "./clock.ts";
import {
  FeesError,
  PAGE_SIZES,
  REASON_MIN,
  toPaisa,
  toRupees,
  type Actor,
  type AuditEvent,
  type ChallanDetail,
  type ChallanFilters,
  type ChallanRow,
  type ChallanStatus,
  type CollectInput,
  type FeesPermission,
  type Method,
  type Page,
  type ReceiptDetail,
  type ReceiptFilters,
  type ReceiptRow,
} from "./fees-shared.ts";
import {
  academicMonth,
  academicYears,
  dues,
  getSchool,
  isoDate,
  pad,
  rand,
  TODAY,
  type School,
} from "./school.ts";

type Inv = School["invoices"][number];

const YEAR = academicYears[0].startYear;
const FEE_DUE_DAY = 10;
const dayNumber = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / 86_400_000;
const sum = <T>(xs: readonly T[], f: (x: T) => number) =>
  xs.reduce((n, x) => n + f(x), 0);

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

type VoidInfo = { reason: string; at: string; by: string };
type Base = {
  id: string;
  studentId: string;
  monthIndex: number;
  rows: Inv[];
  amountPaisa: number;
  paidPaisa: number;
  balancePaisa: number;
  dueOn: string;
};
type Receipt = { number: string; rows: Inv[]; paidAt: string; method: Method };
type Store = {
  school: School;
  version: number;
  /** Receipt number to what the invoices cannot hold: who took it, the reference. */
  meta: Map<string, { by: string; reference: string | null }>;
  /** Voided receipts keep their number and what they were. */
  voided: Map<string, { detail: ReceiptDetail; info: VoidInfo }>;
  keys: Map<string, { payload: string; receipt: string }>;
  adjustments: Map<
    string,
    { kind: "discount" | "fine"; paisa: number; reason: string }[]
  >;
  audit: AuditEvent[];
  cache: { key: string; challans: Base[]; receipts: Receipt[] } | null;
};
const shared = globalThis as unknown as { __hazriFees?: Store };

function store(): Store {
  const school = getSchool();
  if (!shared.__hazriFees || shared.__hazriFees.school !== school) {
    shared.__hazriFees = {
      school,
      version: 0,
      meta: new Map(),
      voided: new Map(),
      keys: new Map(),
      adjustments: new Map(),
      audit: [],
      cache: null,
    };
  }
  return shared.__hazriFees;
}

/** Back to the seeded state. A restart of the server does the same. */
export function resetFeesStore() {
  shared.__hazriFees = undefined;
}

const bump = (st: Store) => {
  st.version += 1;
  st.cache = null;
};

// ---------------------------------------------------------------------------
// Challans
// ---------------------------------------------------------------------------

const challanId = (studentId: string, monthIndex: number) =>
  `ch-${studentId}-${monthIndex}`;

/** Challans and receipts, rebuilt only when an invoice or a mutation changed. */
function projection(st: Store) {
  const s = st.school;
  const key = `${st.version}:${s.invoices.length}:${s.students.length}`;
  if (st.cache?.key === key) return st.cache;
  const groups = new Map<string, Inv[]>();
  const receipts = new Map<string, Inv[]>();
  for (const i of s.invoices) {
    const id = challanId(i.studentId, i.monthIndex);
    const g = groups.get(id);
    if (g) g.push(i);
    else groups.set(id, [i]);
    if (i.receipt) {
      const r = receipts.get(i.receipt);
      if (r) r.push(i);
      else receipts.set(i.receipt, [i]);
    }
  }
  const challans: Base[] = [];
  for (const [id, rows] of groups) {
    const amountPaisa = sum(rows, (i) => i.amountPaisa);
    const paidPaisa = sum(rows, (i) => (i.paidOn ? i.amountPaisa : 0));
    const unpaid = rows.find((i) => !i.paidOn);
    challans.push({
      id,
      studentId: rows[0]!.studentId,
      monthIndex: rows[0]!.monthIndex,
      rows,
      amountPaisa,
      paidPaisa,
      balancePaisa: amountPaisa - paidPaisa,
      dueOn: (unpaid ?? rows[0]!).dueOn,
    });
  }
  const list: Receipt[] = [...receipts].map(([number, rows]) => ({
    number,
    rows,
    paidAt: rows[0]!.paidAt!,
    method: rows[0]!.method!,
  }));
  st.cache = { key, challans, receipts: list };
  return st.cache;
}

const monthKey = (monthIndex: number) => {
  const { year, month } = academicMonth(YEAR, monthIndex);
  return `${year}-${pad(month)}`;
};
const challanNumber = (monthIndex: number, studentIndex: number) =>
  `CH-${monthKey(monthIndex).replace("-", "").slice(2)}-${pad(studentIndex, 4)}`;

function statusOf(b: Base): { status: ChallanStatus; overdueDays: number } {
  const overdueDays =
    b.balancePaisa > 0 ? Math.max(0, dayNumber(TODAY) - dayNumber(b.dueOn)) : 0;
  if (b.balancePaisa === 0) return { status: "paid", overdueDays: 0 };
  if (b.paidPaisa > 0) return { status: "partial", overdueDays };
  return { status: overdueDays > 0 ? "overdue" : "unpaid", overdueDays };
}

function toRow(st: Store, b: Base): ChallanRow {
  const s = st.school;
  const stu = s.students.find((x) => x.id === b.studentId)!;
  const c = s.classById.get(stu.classId)!;
  const { status, overdueDays } = statusOf(b);
  return {
    id: b.id,
    number: challanNumber(b.monthIndex, stu.index),
    studentId: stu.id,
    student: stu.name,
    roll: stu.roll,
    sectionId: c.id,
    section: c.name,
    grade: c.grade,
    guardianPhone: stu.guardianPhone,
    month: monthKey(b.monthIndex),
    dueOn: b.dueOn,
    amountRupees: toRupees(b.amountPaisa),
    paidRupees: toRupees(b.paidPaisa),
    balanceRupees: toRupees(b.balancePaisa),
    status,
    overdueDays,
  };
}

const forbidden = (actor: Actor, permission: FeesPermission, detail?: string) =>
  new FeesError(
    "FEES_FORBIDDEN",
    detail ?? `Role ${actor.role} lacks ${permission}.`,
    { permission, role: actor.role },
  );
function assertCan(actor: Actor, permission: FeesPermission) {
  if (!actor.can(permission)) throw forbidden(actor, permission);
}
function assertSees(
  actor: Actor,
  studentId: string,
  permission: FeesPermission,
) {
  assertCan(actor, permission);
  if (actor.studentIds && !actor.studentIds.includes(studentId))
    throw forbidden(actor, permission, "That student is not yours.");
}
const visible = (actor: Actor, studentId: string) =>
  !actor.studentIds || actor.studentIds.includes(studentId);

const BUCKET_RANGES = {
  "0-30": [0, 30],
  "31-60": [31, 60],
  "61-90": [61, 90],
  "90+": [91, Infinity],
} as const;

function paged<T>(
  rows: T[],
  page: number,
  pageSize: number,
  id: (r: T) => string,
): Page<T> {
  const size = (PAGE_SIZES as readonly number[]).includes(pageSize)
    ? pageSize
    : 25;
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const p = Math.min(Math.max(1, page), pages);
  return {
    rows: rows.slice((p - 1) * size, p * size),
    total: rows.length,
    page: p,
    pages,
    ids: rows.map(id),
  };
}

export function listChallans(
  actor: Actor,
  f: ChallanFilters,
): Page<ChallanRow> {
  assertCan(actor, "fees.view");
  const st = store();
  const owingDays = new Map(dues(st.school).map((d) => [d.id, d.overdueDays]));
  const q = f.q.trim().toLowerCase();
  const range = f.bucket === "all" ? null : BUCKET_RANGES[f.bucket];
  const rows = projection(st)
    .challans.filter(
      (b) =>
        visible(actor, b.studentId) &&
        (f.month === "all" || monthKey(b.monthIndex) === f.month) &&
        (!f.student || b.studentId === f.student),
    )
    .map((b) => toRow(st, b))
    .filter(
      (r) =>
        (!f.section || r.sectionId === f.section) &&
        (!f.grade || String(r.grade) === f.grade) &&
        (f.status === "all" || r.status === f.status) &&
        (!range ||
          (r.balanceRupees > 0 &&
            (owingDays.get(r.studentId) ?? -1) >= range[0] &&
            (owingDays.get(r.studentId) ?? -1) <= range[1])) &&
        (!q ||
          r.student.toLowerCase().includes(q) ||
          r.roll.toLowerCase().includes(q) ||
          r.number.toLowerCase().includes(q) ||
          r.guardianPhone.includes(q)),
    );
  const dir = f.dir === "asc" ? 1 : -1;
  const rank = { overdue: 0, partial: 1, unpaid: 2, paid: 3 } as const;
  const num = (a: string, b: string) =>
    a.localeCompare(b, "en", { numeric: true });
  const cmp: Record<string, (a: ChallanRow, b: ChallanRow) => number> = {
    student: (a, b) => a.student.localeCompare(b.student),
    section: (a, b) => num(a.section, b.section) || num(a.roll, b.roll),
    amount: (a, b) => a.amountRupees - b.amountRupees,
    balance: (a, b) => a.balanceRupees - b.balanceRupees,
    due: (a, b) => a.dueOn.localeCompare(b.dueOn),
    status: (a, b) =>
      rank[a.status] - rank[b.status] || b.overdueDays - a.overdueDays,
  };
  rows.sort((a, b) => dir * cmp[f.sort]!(a, b) || a.id.localeCompare(b.id));
  return paged(rows, f.page, f.pageSize, (r) => r.id);
}

const HEADS = [
  ["tuition", 0.7],
  ["activities", 0.15],
  ["library", 0.1],
] as const;

export function challanDetail(actor: Actor, id: string): ChallanDetail {
  assertCan(actor, "fees.view");
  const st = store();
  const b = projection(st).challans.find((x) => x.id === id);
  if (!b || !visible(actor, b.studentId))
    throw new FeesError("FEES_NOT_FOUND", `No challan ${id}.`);
  const row = toRow(st, b);
  const adj = st.adjustments.get(id) ?? [];
  const adjNet = sum(adj, (a) => (a.kind === "fine" ? a.paisa : -a.paisa));
  // The lines add up to what is payable: the heads, less the concession, less discounts, plus fines.
  const base = (b.amountPaisa - adjNet) / 100;
  const stu = st.school.students.find((x) => x.id === b.studentId)!;
  const concession = rand(stu.index, 41) < 0.08 ? Math.round(base / 9) : 0;
  const gross = base + concession;
  const heads = HEADS.map(([key, share]) => ({
    id: key as string,
    kind: "head" as const,
    rupees: Math.round(gross * share),
  }));
  heads.push({
    id: "development",
    kind: "head",
    rupees: gross - sum(heads, (h) => h.rupees),
  });
  const lines: ChallanDetail["lines"] = [
    ...heads.map((h) => ({
      id: h.id,
      kind: h.kind,
      amountRupees: toRupees(h.rupees * 100),
    })),
    ...(concession
      ? [
          {
            id: "concession",
            kind: "concession" as const,
            amountRupees: toRupees(-concession * 100),
          },
        ]
      : []),
    ...adj.map((a, n) => ({
      id: `${a.kind}-${n}`,
      kind: a.kind,
      amountRupees: toRupees(a.kind === "fine" ? a.paisa : -a.paisa),
      reason: a.reason,
    })),
  ];
  const payments: ChallanDetail["payments"] = b.rows
    .filter((i) => i.receipt)
    .map((i) => ({
      receipt: i.receipt!,
      amountRupees: toRupees(i.amountPaisa),
      method: i.method!,
      paidAt: i.paidAt!,
      status: "valid",
    }));
  for (const [number, v] of st.voided)
    for (const a of v.detail.allocations)
      if (a.challanId === id)
        payments.push({
          receipt: number,
          amountRupees: a.amountRupees,
          method: v.detail.method,
          paidAt: v.detail.paidAt,
          status: "voided",
        });
  payments.sort((a, c) => (a.paidAt < c.paidAt ? 1 : -1));
  const siblings = st.school.students
    .filter(
      (x) =>
        x.guardianPhone === stu.guardianPhone &&
        x.id !== stu.id &&
        visible(actor, x.id),
    )
    .map((x) => ({
      studentId: x.id,
      student: x.name,
      section: st.school.classById.get(x.classId)!.name,
    }));
  return {
    ...row,
    lines,
    payments,
    history: st.audit.filter((e) => e.target === id || e.target === row.number),
    siblings,
  };
}

export function challanSummary(actor: Actor, month: string) {
  assertCan(actor, "fees.view");
  const st = store();
  const s = st.school;
  const mine = projection(st).challans.filter(
    (b) =>
      visible(actor, b.studentId) &&
      (month === "all" || monthKey(b.monthIndex) === month),
  );
  const billed = sum(mine, (b) => b.amountPaisa);
  const collected = sum(mine, (b) => b.paidPaisa);
  const owing = actor.studentIds ? [] : dues(s);
  const pending = s.classes
    .filter((c) => !c.challanGenerated)
    .map((c) => ({
      id: c.id,
      name: c.name,
      students: s.students.filter((x) => x.classId === c.id).length,
    }));
  return {
    billedRupees: toRupees(billed),
    collectedRupees: toRupees(collected),
    outstandingRupees: toRupees(billed - collected),
    collectedPercent: billed ? Math.round((collected / billed) * 100) : 0,
    sectionsWith: s.classes.length - pending.length,
    sectionsTotal: s.classes.length,
    pending,
    studentsOwing: owing.length,
    owingRupees: toRupees(sum(owing, (d) => d.paisa)),
    aging: (Object.keys(BUCKET_RANGES) as (keyof typeof BUCKET_RANGES)[]).map(
      (id) => {
        const [lo, hi] = BUCKET_RANGES[id];
        const rows = owing.filter(
          (d) => d.overdueDays >= lo && d.overdueDays <= hi,
        );
        return {
          id,
          count: rows.length,
          amountRupees: toRupees(sum(rows, (d) => d.paisa)),
        };
      },
    ),
  };
}

/** Months with challans this year, newest first, for the month picker. */
export function challanMonths() {
  const s = store().school;
  return Array.from({ length: s.currentMonth + 1 }, (_, m) =>
    monthKey(m),
  ).reverse();
}

/** The sections, for the section picker. */
export function sectionOptions() {
  return store().school.classes.map((c) => ({
    id: c.id,
    name: c.name,
    grade: c.grade,
  }));
}

/** Students matching a name, roll number or guardian phone, with what they owe. */
export function searchStudents(actor: Actor, q: string) {
  assertCan(actor, "fees.view");
  const st = store();
  const text = q.trim().toLowerCase();
  if (text.length < 2) return [];
  const owing = new Map<string, number>();
  for (const b of projection(st).challans)
    if (b.balancePaisa > 0)
      owing.set(b.studentId, (owing.get(b.studentId) ?? 0) + b.balancePaisa);
  return st.school.students
    .filter(
      (x) =>
        visible(actor, x.id) &&
        (x.name.toLowerCase().includes(text) ||
          x.roll.toLowerCase().includes(text) ||
          x.guardianPhone.includes(text)),
    )
    .slice(0, 8)
    .map((x) => ({
      id: x.id,
      name: x.name,
      roll: x.roll,
      section: st.school.classById.get(x.classId)!.name,
      guardianPhone: x.guardianPhone,
      owingRupees: toRupees(owing.get(x.id) ?? 0),
    }));
}

/** One student as the collect dialog shows them. */
export function studentById(actor: Actor, id: string) {
  assertCan(actor, "fees.view");
  const st = store();
  const x = st.school.students.find((s) => s.id === id);
  if (!x || !visible(actor, id))
    throw new FeesError("FEES_NOT_FOUND", `No student ${id}.`);
  const owing = sum(
    projection(st).challans.filter((b) => b.studentId === id),
    (b) => b.balancePaisa,
  );
  return {
    id: x.id,
    name: x.name,
    roll: x.roll,
    section: st.school.classById.get(x.classId)!.name,
    guardianPhone: x.guardianPhone,
    owingRupees: toRupees(owing),
  };
}

/** Challans with a balance for these students and any sibling of the same guardian, oldest first. */
export function openChallans(actor: Actor, studentIds: string[]): ChallanRow[] {
  assertCan(actor, "fees.view");
  const st = store();
  const phones = new Set(
    st.school.students
      .filter((x) => studentIds.includes(x.id))
      .map((x) => x.guardianPhone),
  );
  const family = new Set(
    st.school.students
      .filter((x) => phones.has(x.guardianPhone) && visible(actor, x.id))
      .map((x) => x.id),
  );
  return projection(st)
    .challans.filter((b) => b.balancePaisa > 0 && family.has(b.studentId))
    .sort((a, b) => a.dueOn.localeCompare(b.dueOn) || a.id.localeCompare(b.id))
    .map((b) => toRow(st, b));
}

// ---------------------------------------------------------------------------
// Receipts
// ---------------------------------------------------------------------------

/** Staff who can take a payment: in today, accountants first. Nobody absent or on leave. */
const collectorPool = (s: School) => {
  const present = s.staff.filter(
    (m) =>
      m.status === "present" && (m.role === "accountant" || m.role === "admin"),
  );
  return {
    accountants: present.filter((m) => m.role === "accountant"),
    all: present,
  };
};

function collectorOf(st: Store, number: string) {
  const meta = st.meta.get(number);
  if (meta) return meta.by;
  const { accountants, all } = collectorPool(st.school);
  const n = Number(number.slice(3));
  const pool = rand(n, 51) < 0.75 && accountants.length ? accountants : all;
  return pool[Math.floor(rand(n, 52) * pool.length)]!.id;
}

function referenceOf(st: Store, r: Receipt) {
  const meta = st.meta.get(r.number);
  if (meta) return meta.reference;
  const n = Number(r.number.slice(3));
  if (r.method === "bank")
    return `TRX${String(Math.floor(rand(n, 61) * 1e8)).padStart(8, "0")}`;
  if (r.method === "wallet")
    return `JC${String(Math.floor(rand(n, 62) * 1e10)).padStart(10, "0")}`;
  return null;
}

function receiptDetailOf(st: Store, r: Receipt): ReceiptDetail {
  const s = st.school;
  const allocations = r.rows.map((i) => {
    const stu = s.students.find((x) => x.id === i.studentId)!;
    return {
      challanId: challanId(i.studentId, i.monthIndex),
      challanNumber: challanNumber(i.monthIndex, stu.index),
      studentId: stu.id,
      student: stu.name,
      section: s.classById.get(stu.classId)!.name,
      month: monthKey(i.monthIndex),
      amountRupees: toRupees(i.amountPaisa),
    };
  });
  const by = collectorOf(st, r.number);
  return {
    number: r.number,
    paidAt: r.paidAt,
    method: r.method,
    reference: referenceOf(st, r),
    by: s.staff.find((m) => m.id === by)?.name ?? by,
    status: "valid",
    amountRupees: toRupees(sum(r.rows, (i) => i.amountPaisa)),
    student: allocations[0]!.student,
    studentId: allocations[0]!.studentId,
    section: allocations[0]!.section,
    more: new Set(allocations.map((a) => a.studentId)).size - 1,
    allocations,
    voided: null,
  };
}

function allReceipts(st: Store): ReceiptDetail[] {
  const live = projection(st).receipts.map((r) => receiptDetailOf(st, r));
  const gone = [...st.voided.values()].map((v) => ({
    ...v.detail,
    status: "voided" as const,
    voided: v.info,
  }));
  return [...live, ...gone];
}

function dayRange(f: ReceiptFilters): [string, string] {
  const today = now().date;
  if (f.range === "today") return [today, today];
  if (f.range === "week") {
    const d = new Date((dayNumber(today) - 6) * 86_400_000);
    return [d.toISOString().slice(0, 10), today];
  }
  if (f.range === "month") return [`${today.slice(0, 7)}-01`, today];
  if (f.range === "year") return [`${YEAR}-04-01`, today];
  return [f.from || `${YEAR}-04-01`, f.to || today];
}

const toReceiptRow = (r: ReceiptDetail): ReceiptRow => {
  const { allocations, voided, ...row } = r;
  void allocations;
  void voided;
  return row;
};

export function listReceipts(
  actor: Actor,
  f: ReceiptFilters,
): Page<ReceiptRow> & { totalRupees: number } {
  assertCan(actor, "fees.view");
  const st = store();
  const [from, to] = dayRange(f);
  const q = f.q.trim().toLowerCase();
  const staffIdOf = (name: string) =>
    st.school.staff.find((m) => m.name === name)?.id;
  const rows = allReceipts(st).filter(
    (r) =>
      r.allocations.some((a) => visible(actor, a.studentId)) &&
      r.paidAt.slice(0, 10) >= from &&
      r.paidAt.slice(0, 10) <= to &&
      (f.method === "all" || r.method === f.method) &&
      (f.status === "all" || r.status === f.status) &&
      (!f.by || staffIdOf(r.by) === f.by) &&
      (!f.student || r.allocations.some((a) => a.studentId === f.student)) &&
      (!q ||
        r.number.toLowerCase().includes(q) ||
        r.allocations.some((a) => a.student.toLowerCase().includes(q)) ||
        (r.reference ?? "").toLowerCase().includes(q)),
  );
  const dir = f.dir === "asc" ? 1 : -1;
  const cmp: Record<string, (a: ReceiptDetail, b: ReceiptDetail) => number> = {
    number: (a, b) => a.number.localeCompare(b.number),
    paidAt: (a, b) => a.paidAt.localeCompare(b.paidAt),
    student: (a, b) => a.student.localeCompare(b.student),
    amount: (a, b) => a.amountRupees - b.amountRupees,
    method: (a, b) => a.method.localeCompare(b.method),
  };
  rows.sort(
    (a, b) => dir * cmp[f.sort]!(a, b) || a.number.localeCompare(b.number),
  );
  const totalRupees = sum(
    rows.filter((r) => r.status === "valid"),
    (r) => r.amountRupees,
  );
  const out = paged(rows, f.page, f.pageSize, (r) => r.number);
  return { ...out, rows: out.rows.map(toReceiptRow), totalRupees };
}

export function receiptByNumber(actor: Actor, number: string): ReceiptDetail {
  assertCan(actor, "fees.view");
  const r = allReceipts(store()).find((x) => x.number === number);
  if (!r || !r.allocations.some((a) => visible(actor, a.studentId)))
    throw new FeesError("FEES_NOT_FOUND", `No receipt ${number}.`);
  return r;
}

/** Collected in a day: total, by method and, for roles that may see it, by staff member. */
export function receiptSummary(actor: Actor, date: string) {
  assertCan(actor, "fees.view");
  const st = store();
  const day = allReceipts(st).filter(
    (r) =>
      r.status === "valid" &&
      r.paidAt.slice(0, 10) === date &&
      r.allocations.some((a) => visible(actor, a.studentId)),
  );
  const by = (key: (r: ReceiptDetail) => string) => {
    const m = new Map<string, { count: number; rupees: number }>();
    for (const r of day) {
      const e = m.get(key(r)) ?? { count: 0, rupees: 0 };
      e.count += 1;
      e.rupees += r.amountRupees;
      m.set(key(r), e);
    }
    return [...m].map(([id, v]) => ({
      id,
      count: v.count,
      amountRupees: v.rupees,
    }));
  };
  return {
    date,
    count: day.length,
    totalRupees: sum(day, (r) => r.amountRupees),
    byMethod: by((r) => r.method),
    byStaff: actor.can("fees.view_staff_breakdown") ? by((r) => r.by) : null,
  };
}

/** Everyone who takes payments, for the staff filter. Empty for roles that may not see staff figures. */
export function collectors(actor: Actor) {
  if (!actor.can("fees.view_staff_breakdown")) return [];
  return collectorPool(store().school).all.map((m) => ({
    id: m.id,
    name: m.name,
  }));
}

export const printChallans = (actor: Actor, ids: string[]) =>
  ids.map((id) => challanDetail(actor, id));
export const printReceipts = (actor: Actor, numbers: string[]) =>
  numbers.map((n) => receiptByNumber(actor, n));

export function dailyReport(actor: Actor, date: string) {
  assertCan(actor, "fees.export");
  const st = store();
  const rows = allReceipts(st)
    .filter((r) => r.paidAt.slice(0, 10) === date)
    .sort((a, b) => a.number.localeCompare(b.number));
  const valid = rows.filter((r) => r.status === "valid");
  return {
    date,
    rows: rows.map(toReceiptRow),
    totalRupees: sum(valid, (r) => r.amountRupees),
    byMethod: (["cash", "bank", "wallet"] as const).map((method) => ({
      method,
      count: valid.filter((r) => r.method === method).length,
      amountRupees: sum(
        valid.filter((r) => r.method === method),
        (r) => r.amountRupees,
      ),
    })),
  };
}

// ---------------------------------------------------------------------------
// Mutations. A failed call throws a FeesError and changes nothing.
// ---------------------------------------------------------------------------

const staffName = (st: Store, id: string) =>
  st.school.staff.find((m) => m.id === id)?.name ?? id;
const stamp = () => {
  const n = now();
  return { date: n.date, at: `${n.date}T${n.time}:00+05:00` };
};
/** The same instant one minute on, in the stored format. */
function minuteAfter(at: string) {
  const d = new Date(Date.parse(at) + 60_000 + 5 * 3_600_000);
  return `${d.toISOString().slice(0, 16)}:00+05:00`;
}
function log(
  st: Store,
  actor: Actor,
  action: AuditEvent["action"],
  target: string,
  detail: string,
) {
  st.audit.unshift({
    at: stamp().at,
    by: staffName(st, actor.staffId),
    action,
    target,
    detail,
  });
}
function reasonOf(reason: string) {
  const r = reason.trim();
  if (r.length < REASON_MIN)
    throw new FeesError(
      "FEES_REASON_REQUIRED",
      `A reason of at least ${REASON_MIN} characters is required.`,
      { field: "reason" },
    );
  return r;
}
function nextReceiptNumber(st: Store) {
  let max = 0;
  for (const r of projection(st).receipts)
    max = Math.max(max, Number(r.number.slice(3)));
  for (const n of st.voided.keys()) max = Math.max(max, Number(n.slice(3)));
  return `${String(YEAR).slice(2)}-${pad(max + 1, 5)}`;
}

/** The number the next receipt will carry. */
export const peekNextReceipt = () => nextReceiptNumber(store());

const everyone = (actor: Actor): Actor => ({ ...actor, studentIds: null });

export function collect(actor: Actor, input: CollectInput): ReceiptDetail {
  assertCan(actor, "fees.collect");
  const st = store();
  const payload = JSON.stringify([
    [...input.challanIds].sort(),
    input.amountRupees,
    input.method,
    input.reference ?? "",
  ]);
  const seen = st.keys.get(input.idempotencyKey);
  if (seen) {
    if (seen.payload !== payload)
      throw new FeesError(
        "FEES_KEY_REUSED",
        "That request key was used for a different payment.",
      );
    return receiptByNumber(everyone(actor), seen.receipt);
  }
  if (!Number.isInteger(input.amountRupees) || input.amountRupees <= 0)
    throw new FeesError(
      "FEES_AMOUNT_INVALID",
      "The amount must be a whole number of rupees above zero.",
      { field: "amount", attempted: input.amountRupees },
    );
  if (input.method !== "cash" && !(input.reference ?? "").trim())
    throw new FeesError(
      "FEES_REFERENCE_REQUIRED",
      "A bank or wallet payment needs its reference.",
      { field: "reference" },
    );
  const proj = projection(st);
  const chosen = input.challanIds.map((id) => {
    const b = proj.challans.find((x) => x.id === id);
    if (!b) throw new FeesError("FEES_NOT_FOUND", `No challan ${id}.`);
    assertSees(actor, b.studentId, "fees.collect");
    return b;
  });
  for (const b of chosen) {
    const expected = input.expected[b.id];
    if (expected === undefined || toPaisa(expected) !== b.balancePaisa)
      throw new FeesError(
        "FEES_BALANCE_CHANGED",
        "The balance changed. Review it and try again.",
        { current: b.balancePaisa / 100, attempted: expected },
      );
  }
  const amount = toPaisa(input.amountRupees);
  const owed = sum(chosen, (b) => b.balancePaisa);
  if (amount > owed)
    throw new FeesError(
      "FEES_OVERPAYMENT",
      "The payment is more than what is owed.",
      { field: "amount", current: owed / 100, attempted: input.amountRupees },
    );

  const number = nextReceiptNumber(st);
  // A receipt is never dated before the one before it, so numbers and times keep the same order.
  const latest = proj.receipts.reduce(
    (m, r) => (r.paidAt > m ? r.paidAt : m),
    "",
  );
  const now0 = stamp();
  const at = latest < now0.at ? now0.at : minuteAfter(latest);
  const date = at.slice(0, 10);
  let left = amount;
  const oldestFirst = [...chosen].sort(
    (a, b) => a.dueOn.localeCompare(b.dueOn) || a.id.localeCompare(b.id),
  );
  for (const b of oldestFirst) {
    if (left === 0) break;
    const take = Math.min(left, b.balancePaisa);
    left -= take;
    const unpaid = b.rows.find((i) => !i.paidOn)!;
    const paid = {
      paidOn: date,
      paidAt: at,
      receipt: number,
      method: input.method,
    };
    if (take === unpaid.amountPaisa) Object.assign(unpaid, paid);
    else {
      st.school.invoices.push({ ...unpaid, amountPaisa: take, ...paid });
      unpaid.amountPaisa -= take;
    }
  }
  st.meta.set(number, {
    by: actor.staffId,
    reference: (input.reference ?? "").trim() || null,
  });
  st.keys.set(input.idempotencyKey, { payload, receipt: number });
  log(st, actor, "collect", number, `${input.amountRupees} by ${input.method}`);
  bump(st);
  return receiptByNumber(everyone(actor), number);
}

export function voidReceipt(
  actor: Actor,
  number: string,
  reason: string,
): ReceiptDetail {
  assertCan(actor, "fees.void_receipt");
  const st = store();
  const text = reasonOf(reason);
  if (st.voided.has(number))
    throw new FeesError(
      "FEES_ALREADY_VOIDED",
      `Receipt ${number} is already void.`,
    );
  const detail = receiptByNumber(everyone(actor), number);
  const info = {
    reason: text,
    at: stamp().at,
    by: staffName(st, actor.staffId),
  };
  for (const i of st.school.invoices.filter((x) => x.receipt === number)) {
    i.paidOn = null;
    i.paidAt = null;
    i.receipt = null;
    i.method = null;
  }
  mergeUnpaid(st);
  const voided = { ...detail, status: "voided" as const, voided: info };
  st.voided.set(number, { detail: voided, info });
  log(st, actor, "void", number, text);
  bump(st);
  return voided;
}

/** One unpaid row per challan: a voided part payment goes back into its balance. */
function mergeUnpaid(st: Store) {
  const first = new Map<string, Inv>();
  const drop = new Set<Inv>();
  for (const i of st.school.invoices) {
    if (i.paidOn) continue;
    const id = challanId(i.studentId, i.monthIndex);
    const head = first.get(id);
    if (!head) first.set(id, i);
    else {
      head.amountPaisa += i.amountPaisa;
      drop.add(i);
    }
  }
  if (drop.size)
    st.school.invoices = st.school.invoices.filter((i) => !drop.has(i));
}

export function adjustChallan(
  actor: Actor,
  id: string,
  input: { kind: "discount" | "fine"; amountRupees: number; reason: string },
): ChallanDetail {
  assertCan(actor, "fees.adjust");
  const st = store();
  const reason = reasonOf(input.reason);
  const b = projection(st).challans.find((x) => x.id === id);
  if (!b) throw new FeesError("FEES_NOT_FOUND", `No challan ${id}.`);
  if (!Number.isInteger(input.amountRupees) || input.amountRupees <= 0)
    throw new FeesError(
      "FEES_AMOUNT_INVALID",
      "The amount must be a whole number of rupees above zero.",
      { field: "amount", attempted: input.amountRupees },
    );
  const paisa = toPaisa(input.amountRupees);
  const unpaid = b.rows.find((i) => !i.paidOn);
  if (input.kind === "discount") {
    if (!unpaid || paisa > unpaid.amountPaisa)
      throw new FeesError(
        "FEES_ADJUST_BELOW_PAID",
        "A discount cannot take the challan below what is already paid.",
        {
          field: "amount",
          current: b.balancePaisa / 100,
          attempted: input.amountRupees,
        },
      );
    unpaid.amountPaisa -= paisa;
    if (unpaid.amountPaisa === 0)
      st.school.invoices = st.school.invoices.filter((i) => i !== unpaid);
  } else if (unpaid) unpaid.amountPaisa += paisa;
  else
    st.school.invoices.push({
      ...b.rows[0]!,
      amountPaisa: paisa,
      dueOn: TODAY,
      paidOn: null,
      paidAt: null,
      receipt: null,
      method: null,
    });
  st.adjustments.set(id, [
    ...(st.adjustments.get(id) ?? []),
    { kind: input.kind, paisa, reason },
  ]);
  log(
    st,
    actor,
    "adjust",
    id,
    `${input.kind} ${input.amountRupees}: ${reason}`,
  );
  bump(st);
  return challanDetail(everyone(actor), id);
}

export function cancelChallan(actor: Actor, id: string, reason: string) {
  assertCan(actor, "fees.cancel_challan");
  const st = store();
  const text = reasonOf(reason);
  const b = projection(st).challans.find((x) => x.id === id);
  if (!b) throw new FeesError("FEES_NOT_FOUND", `No challan ${id}.`);
  const payments = b.rows.filter((i) => i.paidOn).length;
  if (payments)
    throw new FeesError(
      "FEES_HAS_PAYMENTS",
      "A challan with payments cannot be cancelled. Void the receipts first.",
      { current: payments },
    );
  const rows = new Set(b.rows);
  st.school.invoices = st.school.invoices.filter((i) => !rows.has(i));
  log(st, actor, "cancel", id, text);
  bump(st);
  return { id };
}

/** Creates this month's challans for sections without them. Running it again creates nothing. */
export function generateChallans(actor: Actor, sectionIds?: string[]) {
  assertCan(actor, "fees.generate_challans");
  const st = store();
  const s = st.school;
  const { year, month } = academicMonth(YEAR, s.currentMonth);
  const has = new Set(
    projection(st)
      .challans.filter((b) => b.monthIndex === s.currentMonth)
      .map((b) => b.studentId),
  );
  const created: { id: string; name: string; count: number }[] = [];
  const skipped: {
    id: string;
    name: string;
    reason: "already_generated" | "no_students" | "not_selected";
  }[] = [];
  for (const c of s.classes) {
    if (sectionIds && !sectionIds.includes(c.id)) {
      skipped.push({ id: c.id, name: c.name, reason: "not_selected" });
      continue;
    }
    if (c.challanGenerated) {
      skipped.push({ id: c.id, name: c.name, reason: "already_generated" });
      continue;
    }
    const pupils = s.students.filter(
      (x) => x.classId === c.id && x.joinedMonth <= s.currentMonth,
    );
    if (!pupils.length) {
      skipped.push({ id: c.id, name: c.name, reason: "no_students" });
      continue;
    }
    let count = 0;
    for (const p of pupils) {
      if (has.has(p.id)) continue;
      s.invoices.push({
        studentId: p.id,
        monthIndex: s.currentMonth,
        amountPaisa: c.feePaisa,
        dueOn: isoDate(year, month, FEE_DUE_DAY),
        paidOn: null,
        paidAt: null,
        receipt: null,
        method: null,
      });
      count += 1;
    }
    c.challanGenerated = true;
    created.push({ id: c.id, name: c.name, count });
  }
  if (created.length) {
    log(
      st,
      actor,
      "generate",
      monthKey(s.currentMonth),
      created.map((c) => c.name).join(", "),
    );
    bump(st);
  }
  return { created, skipped };
}

export function auditEvents(actor: Actor) {
  assertCan(actor, "fees.view_staff_breakdown");
  return store().audit;
}
