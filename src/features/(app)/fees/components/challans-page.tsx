import { FilePlus2, Lock, Receipt } from "lucide-react";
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
import { Progress } from "@/components/ui/progress";
import { can } from "@/config/permissions";
import { Link } from "@/i18n/navigation";
import {
  challanDetail,
  challanMonths,
  challanSummary,
  listChallans,
  sectionOptions,
  studentById,
} from "@/lib/mock/fees";
import {
  FEES_PERMISSIONS,
  FeesError,
  type Actor,
} from "@/lib/mock/fees-shared";

import { challansHref, parseChallans, type Params } from "../lib/params";
import { getActor } from "../server/actor";
import { simulate } from "../server/simulate";

import { ChallanSheetView } from "./challan-sheet-view";
import { ChallansView } from "./challans-view";
import { FeesActionsProvider, type Dialog } from "./fees-actions";
import { HeaderActions } from "./header-actions";
import {
  ChallansListSkeleton,
  ChallansLoading,
  SummarySkeleton,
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

export async function AccessDenied() {
  const t = await getTranslations("Challans.denied");
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Lock aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>{t("title")}</EmptyTitle>
        <EmptyDescription>{t("description")}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

/** The challans page. The shell renders at once; every part below streams in on its own. */
export function ChallansPage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  return (
    <Suspense fallback={<ChallansLoading />}>
      <Host searchParams={searchParams} />
    </Suspense>
  );
}

/** The dialog a link asked for: ?collect=1 (with ?student= or ?challan=) or ?generate=1. */
function seedOf(
  actor: Actor,
  parsed: ReturnType<typeof parseChallans>,
): Dialog | null {
  if (parsed.generate && actor.can("fees.generate_challans"))
    return { type: "generate" };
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
  const t = await getTranslations("Challans");
  const parsed = parseChallans(await searchParams, challanMonths()[0]!);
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
          <HeaderActions generate />
        </header>
        <Part fallback={<SummarySkeleton />}>
          <Summary month={parsed.filters.month} />
        </Part>
        <Part fallback={<ChallansListSkeleton />}>
          <List parsed={parsed} />
        </Part>
        {parsed.challan ? (
          <Part fallback={null}>
            <ChallanSheet id={parsed.challan} />
          </Part>
        ) : null}
      </div>
    </FeesActionsProvider>
  );
}

async function Summary({ month }: { month: string }) {
  await simulate();
  const actor = getActor();
  const [t, format] = await Promise.all([
    getTranslations("Challans"),
    getFormatter(),
  ]);
  const s = challanSummary(actor, month);
  const money = (n: number) => t("money", { amount: format.number(n) });
  const monthLabel =
    month === "all"
      ? t("summary.allMonths")
      : format.dateTime(new Date(`${month}-15T12:00:00+05:00`), {
          month: "long",
          year: "numeric",
          timeZone: "Asia/Karachi",
        });
  return (
    <div className="grid gap-4 lg:grid-cols-3 [&>*]:min-w-0">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>{t("summary.title", { month: monthLabel })}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <dl className="grid gap-4 sm:grid-cols-3">
            <div>
              <dt className="text-muted-foreground text-sm">
                {t("summary.billed")}
              </dt>
              <dd className="text-xl font-semibold tabular-nums">
                {money(s.billedRupees)}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground text-sm">
                {t("summary.collected")}
              </dt>
              <dd className="text-xl font-semibold tabular-nums">
                {money(s.collectedRupees)}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground text-sm">
                {t("summary.outstanding")}
              </dt>
              <dd className="text-xl font-semibold tabular-nums">
                {money(s.outstandingRupees)}
              </dd>
            </div>
          </dl>
          <Progress
            value={s.collectedPercent}
            aria-label={t("summary.collectedPercent", {
              percent: format.number(s.collectedPercent),
            })}
          />
          <p className="text-muted-foreground text-sm">
            {t("summary.collectedPercent", {
              percent: format.number(s.collectedPercent),
            })}
          </p>
          {!actor.studentIds ? (
            <p className="text-sm">
              {t("summary.sections", {
                with: format.number(s.sectionsWith),
                total: format.number(s.sectionsTotal),
              })}
              {s.pending.length > 0
                ? ` ${t("summary.without", { names: s.pending.map((p) => p.name).join(", ") })}`
                : ""}
            </p>
          ) : null}
        </CardContent>
      </Card>
      {!actor.studentIds ? (
        <Card>
          <CardHeader>
            <CardTitle>
              {t("aging.title", {
                count: format.number(s.studentsOwing),
                amount: money(s.owingRupees),
              })}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="grid gap-1">
              {s.aging.map((b) => (
                <li key={b.id} className="flex items-center gap-2">
                  <Link
                    href={challansHref({ month, bucket: b.id })}
                    className="hover:bg-muted flex min-h-11 flex-1 items-center justify-between gap-3 rounded-lg px-2 text-sm"
                  >
                    <span>{t(`aging.${b.id}`)}</span>
                    <span className="tabular-nums">
                      {t("aging.line", {
                        count: format.number(b.count),
                        amount: money(b.amountRupees),
                      })}
                    </span>
                  </Link>
                  {b.count > 0 && can("notices.target_by_dues") ? (
                    <Link
                      href={`/notices?create=1&dues=${b.id}`}
                      className="text-primary focus-visible:ring-ring shrink-0 rounded-sm text-xs font-medium hover:underline focus-visible:ring-2 focus-visible:outline-none"
                    >
                      {t("aging.notify")}
                    </Link>
                  ) : null}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}

async function List({ parsed }: { parsed: ReturnType<typeof parseChallans> }) {
  const forced = await simulate();
  const actor = getActor();
  const page = listChallans(actor, parsed.filters);
  const months = challanMonths();
  const sections = sectionOptions();
  const t = await getTranslations("Challans.empty");
  if (
    forced === "empty" ||
    (page.total === 0 && isDefaultView(parsed.filters, months[0]!))
  ) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            {actor.can("fees.generate_challans") ? (
              <FilePlus2 aria-hidden="true" />
            ) : (
              <Receipt aria-hidden="true" />
            )}
          </EmptyMedia>
          <EmptyTitle>{t("challansTitle")}</EmptyTitle>
          <EmptyDescription>{t("challansBody")}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }
  return (
    <ChallansView
      page={page}
      filters={parsed.filters}
      months={months}
      sections={sections}
      scoped={actor.studentIds !== null}
    />
  );
}

const isDefaultView = (
  f: ReturnType<typeof parseChallans>["filters"],
  month: string,
) =>
  f.month === month &&
  !f.section &&
  !f.grade &&
  f.status === "all" &&
  f.bucket === "all" &&
  !f.student &&
  !f.q;

async function ChallanSheet({ id }: { id: string }) {
  const actor = getActor();
  let detail: ReturnType<typeof challanDetail> | null = null;
  try {
    detail = challanDetail(actor, id);
  } catch (e) {
    if (!(e instanceof FeesError)) throw e;
  }
  return (
    <ChallanSheetView
      detail={detail}
      canAdjust={actor.can("fees.adjust")}
      canCancel={actor.can("fees.cancel_challan")}
      canCollect={actor.can("fees.collect")}
    />
  );
}
