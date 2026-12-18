import { Receipt } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { CardBoundary } from "@/components/(app)/card-boundary";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { now } from "@/lib/mock/clock";
import {
  challanDetail,
  collectors,
  listReceipts,
  receiptByNumber,
  receiptSummary,
  studentById,
} from "@/lib/mock/fees";
import {
  FEES_PERMISSIONS,
  FeesError,
  type Actor,
} from "@/lib/mock/fees-shared";

import { parseReceipts, type Params } from "../lib/params";
import { getActor } from "../server/actor";
import { simulate } from "../server/simulate";

import { AccessDenied } from "./challans-page";
import { FeesActionsProvider, type Dialog } from "./fees-actions";
import { HeaderActions } from "./header-actions";
import { ReceiptSheetView } from "./receipt-sheet-view";
import { ReceiptsView } from "./receipts-view";
import {
  ChallansListSkeleton,
  ReceiptsLoading,
  ReceiptsSummarySkeleton,
} from "./skeletons";

/** One async part of the page: its own error boundary, Suspense and skeleton. */
function Part({
  fallback,
  children,
}: {
  fallback: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <CardBoundary>
      <Suspense fallback={fallback}>{children}</Suspense>
    </CardBoundary>
  );
}

/** The receipts page. The shell renders at once; every part below streams in on its own. */
export function ReceiptsPage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  return (
    <Suspense fallback={<ReceiptsLoading />}>
      <Host searchParams={searchParams} />
    </Suspense>
  );
}

/** ?collect=1 opens the payment dialog, with the student or challan a link named. */
function seedOf(
  actor: Actor,
  parsed: ReturnType<typeof parseReceipts>,
): Dialog | null {
  if (!parsed.collect || !actor.can("fees.collect")) return null;
  try {
    const challan = parsed.challan
      ? challanDetail(actor, parsed.challan)
      : null;
    const id = challan?.studentId ?? parsed.filters.student;
    return {
      type: "collect",
      student: id ? studentById(actor, id) : undefined,
      challanId: challan?.id,
    };
  } catch (e) {
    if (e instanceof FeesError) return { type: "collect" };
    throw e;
  }
}

async function Host({ searchParams }: { searchParams: Promise<Params> }) {
  const actor = getActor();
  if (!actor.can("fees.view")) return <AccessDenied />;
  const t = await getTranslations("Receipts");
  const parsed = parseReceipts(await searchParams);
  const today = now().date;
  return (
    <FeesActionsProvider
      permissions={FEES_PERMISSIONS.filter((p) => actor.can(p))}
      initial={seedOf(actor, parsed)}
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div className="grid gap-1">
            <h1 className="text-2xl font-semibold">{t("title")}</h1>
            <p className="text-muted-foreground text-sm">{t("description")}</p>
          </div>
          <HeaderActions reportDate={today} />
        </header>
        <Part fallback={<ReceiptsSummarySkeleton />}>
          <Summary date={today} />
        </Part>
        <Part fallback={<ChallansListSkeleton />}>
          <List parsed={parsed} />
        </Part>
        {parsed.receipt ? (
          <Part fallback={null}>
            <ReceiptSheet number={parsed.receipt} />
          </Part>
        ) : null}
      </div>
    </FeesActionsProvider>
  );
}

async function Summary({ date }: { date: string }) {
  await simulate();
  const actor = getActor();
  const [t, tm, format] = await Promise.all([
    getTranslations("Receipts"),
    getTranslations("Challans.methods"),
    getFormatter(),
  ]);
  const s = receiptSummary(actor, date);
  const money = (n: number) => t("money", { amount: format.number(n) });
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("summary.title")}</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        <dl className="grid gap-4 sm:grid-cols-4">
          <div>
            <dt className="text-muted-foreground text-sm">
              {t("summary.total")}
            </dt>
            <dd className="text-xl font-semibold tabular-nums">
              {money(s.totalRupees)}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground text-sm">
              {t("summary.count")}
            </dt>
            <dd className="text-xl font-semibold tabular-nums">
              {format.number(s.count)}
            </dd>
          </div>
          {s.byMethod.map((m) => (
            <div key={m.id}>
              <dt className="text-muted-foreground text-sm">
                {tm(m.id as "cash" | "bank" | "wallet")}
              </dt>
              <dd className="font-semibold tabular-nums">
                {money(m.amountRupees)}
              </dd>
            </div>
          ))}
        </dl>
        {s.byStaff && s.byStaff.length > 0 ? (
          <ul className="text-muted-foreground flex flex-wrap gap-x-6 gap-y-1 text-sm">
            {s.byStaff.map((b) => (
              <li key={b.id}>
                {t("summary.byStaff", {
                  name: b.id,
                  count: format.number(b.count),
                  amount: money(b.amountRupees),
                })}
              </li>
            ))}
          </ul>
        ) : null}
      </CardContent>
    </Card>
  );
}

async function List({ parsed }: { parsed: ReturnType<typeof parseReceipts> }) {
  const forced = await simulate();
  const actor = getActor();
  const page = listReceipts(actor, parsed.filters);
  const t = await getTranslations("Receipts.empty");
  const idle =
    parsed.filters.range === "today" &&
    parsed.filters.method === "all" &&
    parsed.filters.status === "all" &&
    !parsed.filters.by &&
    !parsed.filters.q &&
    !parsed.filters.student;
  if (forced === "empty" || (page.total === 0 && idle)) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Receipt aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle>{t("todayTitle")}</EmptyTitle>
          <EmptyDescription>{t("todayBody")}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }
  return (
    <ReceiptsView
      page={page}
      filters={parsed.filters}
      staff={collectors(actor)}
      canVoid={actor.can("fees.void_receipt")}
      canPrint={actor.can("fees.view")}
    />
  );
}

async function ReceiptSheet({ number }: { number: string }) {
  const actor = getActor();
  let detail: ReturnType<typeof receiptByNumber> | null = null;
  try {
    detail = receiptByNumber(actor, number);
  } catch (e) {
    if (!(e instanceof FeesError)) throw e;
  }
  return (
    <ReceiptSheetView
      detail={detail}
      canVoid={detail !== null && actor.can("fees.void_receipt")}
    />
  );
}
