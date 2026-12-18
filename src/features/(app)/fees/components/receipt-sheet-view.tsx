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
import type { ReceiptDetail } from "@/lib/mock/fees-shared";

import { challansHref, receiptsHref } from "../lib/params";

import { useFeesActions } from "./fees-actions";
import { StatusBadge, useDates, useMoney } from "./shared";

/** One receipt: what it paid, who took it and how. Open or closed is the ?receipt= param, so back closes it. */
export function ReceiptSheetView({
  detail,
  canVoid,
}: {
  detail: ReceiptDetail | null;
  canVoid: boolean;
}) {
  const t = useTranslations("Receipts.sheet");
  const tm = useTranslations("Challans.methods");
  const router = useRouter();
  const params = useSearchParams();
  const side = useDirection() === "rtl" ? "left" : "right";
  const money = useMoney();
  const dates = useDates();
  const { open, print } = useFeesActions();
  const rest = Object.fromEntries(
    [...params.entries()].filter(([k]) => k !== "receipt"),
  );

  return (
    <Sheet
      open
      onOpenChange={(o) => {
        if (!o) router.push(receiptsHref(rest), { scroll: false });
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
            {detail ? dates.dayTime(detail.paidAt) : t("missingBody")}
          </SheetDescription>
        </SheetHeader>
        {detail ? (
          <div className="grid gap-6 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={detail.status} />
              <span className="font-semibold tabular-nums">
                {money(detail.amountRupees)}
              </span>
            </div>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-muted-foreground">{t("method")}</dt>
                <dd>{tm(detail.method)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">{t("by")}</dt>
                <dd>{detail.by}</dd>
              </div>
              {detail.reference ? (
                <div>
                  <dt className="text-muted-foreground">{t("reference")}</dt>
                  <dd className="tabular-nums">{detail.reference}</dd>
                </div>
              ) : null}
            </dl>
            {detail.voided ? (
              <p
                role="status"
                className="border-danger/40 grid gap-1 rounded-lg border p-3 text-sm"
              >
                <span className="font-medium">
                  {t("voidedLine", {
                    by: detail.voided.by,
                    when: dates.dayTime(detail.voided.at),
                  })}
                </span>
                <span>{detail.voided.reason}</span>
              </p>
            ) : null}
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                onClick={() =>
                  print({ kind: "receipts", ids: [detail.number] })
                }
              >
                <Printer aria-hidden="true" />
                {t("print")}
              </Button>
              {canVoid && detail.status === "valid" ? (
                <Button
                  variant="outline"
                  onClick={() => open({ type: "void", number: detail.number })}
                >
                  {t("void")}
                </Button>
              ) : null}
            </div>
            <section className="grid gap-2">
              <h2 className="text-sm font-medium">{t("allocations")}</h2>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("student")}</TableHead>
                    <TableHead>{t("challan")}</TableHead>
                    <TableHead className="text-end">{t("amount")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {detail.allocations.map((a) => (
                    <TableRow key={a.challanId + a.amountRupees}>
                      <TableCell>
                        {a.student} · {a.section}
                      </TableCell>
                      <TableCell>
                        <Link
                          href={challansHref({
                            month: a.month,
                            challan: a.challanId,
                          })}
                          className="tabular-nums hover:underline"
                        >
                          {a.challanNumber}
                        </Link>
                        <p className="text-muted-foreground text-xs">
                          {dates.month(a.month)}
                        </p>
                      </TableCell>
                      <TableCell className="text-end tabular-nums">
                        {money(a.amountRupees)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </section>
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
