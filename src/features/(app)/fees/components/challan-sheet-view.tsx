"use client";

import { useDirection } from "@base-ui/react/direction-provider";
import { Printer } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Link, useRouter } from "@/i18n/navigation";
import type { ChallanDetail } from "@/lib/mock/fees-shared";

import { challansHref, receiptsHref } from "../lib/params";

import { useFeesActions } from "./fees-actions";
import { StatusBadge, lineKey, useDates, useMoney } from "./shared";

/** One challan: lines, payments, history and what can be done with it. Open or closed is the ?challan= param, so back closes it. */
export function ChallanSheetView({
  detail,
  canAdjust = false,
  canCancel = false,
  canCollect = false,
}: {
  detail: ChallanDetail | null;
  canAdjust?: boolean;
  canCancel?: boolean;
  canCollect?: boolean;
}) {
  const t = useTranslations("Challans.sheet");
  const tm = useTranslations("Challans.methods");
  const tl = useTranslations("Challans.print.line");
  const router = useRouter();
  const params = useSearchParams();
  const side = useDirection() === "rtl" ? "left" : "right";
  const money = useMoney();
  const dates = useDates();
  const { open, print } = useFeesActions();

  const rest = Object.fromEntries(
    [...params.entries()].filter(([k]) => k !== "challan"),
  );

  return (
    <Sheet
      open
      onOpenChange={(o) => {
        if (!o) router.push(challansHref(rest), { scroll: false });
      }}
    >
      <SheetContent
        side={side}
        className="gap-0 overflow-y-auto data-[side=left]:w-full data-[side=right]:w-full data-[side=left]:sm:w-2/3 data-[side=left]:sm:max-w-none data-[side=right]:sm:w-2/3 data-[side=right]:sm:max-w-none"
      >
        <SheetHeader>
          <SheetTitle>
            {detail ? t("title", { number: detail.number }) : t("missingTitle")}
          </SheetTitle>
          <SheetDescription>
            {detail
              ? t("subtitle", {
                  student: detail.student,
                  section: detail.section,
                  month: dates.month(detail.month),
                })
              : t("missingBody")}
          </SheetDescription>
        </SheetHeader>
        {detail ? (
          <div className="grid gap-6 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={detail.status} />
              <span className="text-muted-foreground text-sm">
                {t("due", { date: dates.day(detail.dueOn) })}
              </span>
            </div>
            <dl className="grid grid-cols-3 gap-3">
              {(
                [
                  ["amount", detail.amountRupees],
                  ["paid", detail.paidRupees],
                  ["balance", detail.balanceRupees],
                ] as const
              ).map(([k, v]) => (
                <div key={k}>
                  <dt className="text-muted-foreground text-sm">{t(k)}</dt>
                  <dd className="font-semibold tabular-nums">{money(v)}</dd>
                </div>
              ))}
            </dl>

            <div className="flex flex-wrap gap-2">
              {canCollect && detail.balanceRupees > 0 ? (
                <Button
                  onClick={() =>
                    open({ type: "collect", challanId: detail.id })
                  }
                >
                  {t("collect")}
                </Button>
              ) : null}
              {canAdjust ? (
                <Button
                  variant="outline"
                  onClick={() => open({ type: "adjust", row: detail })}
                >
                  {t("adjust")}
                </Button>
              ) : null}
              {canCancel && detail.paidRupees === 0 ? (
                <Button
                  variant="outline"
                  onClick={() => open({ type: "cancel", row: detail })}
                >
                  {t("cancel")}
                </Button>
              ) : null}
              <Button
                variant="outline"
                onClick={() => print({ kind: "challans", ids: [detail.id] })}
              >
                <Printer aria-hidden="true" />
                {t("print")}
              </Button>
            </div>

            <section className="grid gap-2">
              <h2 className="text-sm font-medium">{t("lines")}</h2>
              <Table>
                <TableBody>
                  {detail.lines.map((l) => (
                    <TableRow key={l.id}>
                      <TableCell>
                        {tl(lineKey(l))}
                        {l.reason ? (
                          <span className="text-muted-foreground block text-xs">
                            {l.reason}
                          </span>
                        ) : null}
                      </TableCell>
                      <TableCell className="text-end tabular-nums">
                        {money(l.amountRupees)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </section>

            <section className="grid gap-2">
              <h2 className="text-sm font-medium">{t("payments")}</h2>
              {detail.payments.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  {t("noPayments")}
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("receipt")}</TableHead>
                      <TableHead>{t("when")}</TableHead>
                      <TableHead>{t("method")}</TableHead>
                      <TableHead className="text-end">{t("amount")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {detail.payments.map((p) => (
                      <TableRow key={p.receipt}>
                        <TableCell>
                          <Link
                            href={receiptsHref({
                              receipt: p.receipt,
                              range: "year",
                            })}
                            className="tabular-nums hover:underline"
                          >
                            {p.receipt}
                          </Link>
                          {p.status === "voided" ? (
                            <span className="ms-2">
                              <StatusBadge status="voided" />
                            </span>
                          ) : null}
                        </TableCell>
                        <TableCell>{dates.dayTime(p.paidAt)}</TableCell>
                        <TableCell>{tm(p.method)}</TableCell>
                        <TableCell className="text-end tabular-nums">
                          {money(p.amountRupees)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </section>

            {detail.siblings.length > 0 ? (
              <section className="grid gap-2">
                <h2 className="text-sm font-medium">{t("siblings")}</h2>
                <ul className="grid gap-1 text-sm">
                  {detail.siblings.map((s) => (
                    <li key={s.studentId}>
                      <Link
                        href={challansHref({
                          month: "all",
                          student: s.studentId,
                        })}
                        className="hover:underline"
                      >
                        {s.student} · {s.section}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {detail.history.length > 0 ? (
              <section className="grid gap-2">
                <h2 className="text-sm font-medium">{t("history")}</h2>
                <ul className="grid gap-1 text-sm">
                  {detail.history.map((e, i) => (
                    <li key={i}>
                      {t(`event.${e.action}`)} · {e.by} · {dates.dayTime(e.at)}
                      {e.detail ? (
                        <span className="text-muted-foreground block text-xs">
                          {e.detail}
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
