"use client";

import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { createPortal } from "react-dom";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SchoolLockup } from "@/components/(app)/school-lockup";
import type { ChallanDetail, ReceiptDetail } from "@/lib/mock/fees-shared";
import type { Bank, SchoolBranding } from "@/lib/mock/school-profile-shared";

import type { PrintDocs } from "../server/actions";

import { lineKey, useDates, useMoney } from "./shared";

const CHALLAN_COPIES = ["bank", "school", "family"] as const;
const RECEIPT_COPIES = ["family", "school"] as const;

/**
 * Renders a print job into #print-root, opens the browser's print dialog and clears itself afterwards.
 * Printing uses print styles only: the page's own content is hidden by the @media print rules in globals.css.
 */
export function PrintHost({
  docs,
  onDone,
}: {
  docs: PrintDocs | null;
  onDone: () => void;
}) {
  useEffect(() => {
    if (!docs) return;
    const done = () => onDone();
    window.addEventListener("afterprint", done, { once: true });
    // One frame so the documents are in the page before the dialog opens.
    const frame = requestAnimationFrame(() => window.print());
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("afterprint", done);
    };
  }, [docs, onDone]);

  if (!docs) return null;
  const landscape = docs.kind === "challans";
  return createPortal(
    <div id="print-root">
      <style>{`@page { size: ${landscape ? "A4 landscape" : "A4"}; margin: 8mm; }`}</style>
      {docs.kind === "challans" ? (
        docs.docs.map((d) => (
          <ChallanSheet
            key={d.id}
            detail={d}
            school={docs.school}
            bank={docs.banks[d.month] ?? null}
          />
        ))
      ) : docs.kind === "receipts" ? (
        docs.docs.map((d) => (
          <ReceiptSheet key={d.number} receipt={d} school={docs.school} />
        ))
      ) : (
        <DailyReport report={docs.report} school={docs.school} />
      )}
    </div>,
    document.body,
  );
}

export function ChallanSheet({
  detail,
  school,
  bank,
}: {
  detail: ChallanDetail;
  school: SchoolBranding;
  bank: Bank | null;
}) {
  const t = useTranslations("Challans.print");
  const tb = useTranslations("School.bank");
  const money = useMoney();
  const dates = useDates();
  return (
    <section className="grid break-after-page grid-cols-3 gap-4 text-xs">
      {CHALLAN_COPIES.map((copy) => (
        <article key={copy} className="grid content-start gap-2 border p-3">
          <header className="flex items-start justify-between gap-2">
            <div className="grid gap-1">
              <SchoolLockup school={school} align="start" />
              <p>{t("challanTitle")}</p>
            </div>
            <p className="font-medium">{t(`copy.${copy}`)}</p>
          </header>
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
            <dt>{t("number")}</dt>
            <dd className="font-medium tabular-nums">{detail.number}</dd>
            <dt>{t("month")}</dt>
            <dd>{dates.month(detail.month)}</dd>
            <dt>{t("dueOn")}</dt>
            <dd>{dates.day(detail.dueOn)}</dd>
            <dt>{t("student")}</dt>
            <dd>{detail.student}</dd>
            <dt>{t("section")}</dt>
            <dd>
              {detail.section} · {detail.roll}
            </dd>
          </dl>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("item")}</TableHead>
                <TableHead className="text-end">{t("amount")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {detail.lines.map((l) => (
                <TableRow key={l.id}>
                  <TableCell>{t(`line.${lineKey(l)}`)}</TableCell>
                  <TableCell className="text-end tabular-nums">
                    {money(l.amountRupees)}
                  </TableCell>
                </TableRow>
              ))}
              <TableRow>
                <TableCell className="font-medium">{t("total")}</TableCell>
                <TableCell className="text-end font-medium tabular-nums">
                  {money(detail.amountRupees)}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>{t("paid")}</TableCell>
                <TableCell className="text-end tabular-nums">
                  {money(detail.paidRupees)}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium">{t("balance")}</TableCell>
                <TableCell className="text-end font-medium tabular-nums">
                  {money(detail.balanceRupees)}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
          {bank ? (
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 border-t pt-2">
              <dt>{tb("bankName")}</dt>
              <dd>
                {bank.bankName}
                {bank.branch ? `, ${bank.branch}` : ""}
              </dd>
              <dt>{tb("accountTitle")}</dt>
              <dd>{bank.accountTitle}</dd>
              <dt>{tb("accountNo")}</dt>
              <dd className="tabular-nums" dir="ltr">
                {bank.accountNo}
              </dd>
              {bank.instruction ? (
                <dd className="col-span-2">{bank.instruction}</dd>
              ) : null}
            </dl>
          ) : null}
          <p className="pt-6">{t("stamp")}</p>
        </article>
      ))}
    </section>
  );
}

export function ReceiptSheet({
  receipt,
  school,
}: {
  receipt: ReceiptDetail;
  school: SchoolBranding;
}) {
  const t = useTranslations("Challans.print");
  const tm = useTranslations("Challans.methods");
  const money = useMoney();
  const dates = useDates();
  return (
    <section className="grid break-after-page gap-6 text-sm">
      {RECEIPT_COPIES.map((copy) => (
        <article key={copy} className="grid content-start gap-3 border p-4">
          <header className="flex items-start justify-between gap-2">
            <div className="grid gap-1">
              <SchoolLockup school={school} align="start" />
              <p>{t("receiptTitle")}</p>
            </div>
            <div className="text-end">
              <p className="font-medium">{t(`copy.${copy}`)}</p>
              <p className="tabular-nums">{receipt.number}</p>
            </div>
          </header>
          {receipt.status === "voided" ? (
            <p className="border p-2 font-semibold">
              {t("voided")}
              {receipt.voided ? ` · ${receipt.voided.reason}` : ""}
            </p>
          ) : null}
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
            <dt>{t("date")}</dt>
            <dd>{dates.dayTime(receipt.paidAt)}</dd>
            <dt>{t("method")}</dt>
            <dd>
              {tm(receipt.method)}
              {receipt.reference ? ` · ${receipt.reference}` : ""}
            </dd>
            <dt>{t("receivedBy")}</dt>
            <dd>{receipt.by}</dd>
          </dl>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("student")}</TableHead>
                <TableHead>{t("challan")}</TableHead>
                <TableHead>{t("month")}</TableHead>
                <TableHead className="text-end">{t("amount")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {receipt.allocations.map((a) => (
                <TableRow key={a.challanId + a.amountRupees}>
                  <TableCell>
                    {a.student} · {a.section}
                  </TableCell>
                  <TableCell className="tabular-nums">
                    {a.challanNumber}
                  </TableCell>
                  <TableCell>{dates.month(a.month)}</TableCell>
                  <TableCell className="text-end tabular-nums">
                    {money(a.amountRupees)}
                  </TableCell>
                </TableRow>
              ))}
              <TableRow>
                <TableCell colSpan={3} className="font-medium">
                  {t("total")}
                </TableCell>
                <TableCell className="text-end font-medium tabular-nums">
                  {money(receipt.amountRupees)}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
          <p className="pt-6">{t("stamp")}</p>
        </article>
      ))}
    </section>
  );
}

function DailyReport({
  report,
  school,
}: {
  report: Extract<PrintDocs, { kind: "report" }>["report"];
  school: SchoolBranding;
}) {
  const t = useTranslations("Challans.print");
  const tm = useTranslations("Challans.methods");
  const money = useMoney();
  const dates = useDates();
  return (
    <section className="grid gap-4 text-sm">
      <header className="grid gap-1">
        <SchoolLockup school={school} align="start" />
        <p>{t("reportTitle", { date: dates.day(report.date) })}</p>
      </header>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("number")}</TableHead>
            <TableHead>{t("time")}</TableHead>
            <TableHead>{t("student")}</TableHead>
            <TableHead>{t("method")}</TableHead>
            <TableHead>{t("receivedBy")}</TableHead>
            <TableHead className="text-end">{t("amount")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {report.rows.map((r) => (
            <TableRow key={r.number}>
              <TableCell className="tabular-nums">{r.number}</TableCell>
              <TableCell>{dates.time(r.paidAt)}</TableCell>
              <TableCell>
                {r.student}
                {r.more > 0 ? ` +${r.more}` : ""}
              </TableCell>
              <TableCell>{tm(r.method)}</TableCell>
              <TableCell>{r.by}</TableCell>
              <TableCell className="text-end tabular-nums">
                {r.status === "voided" ? t("voided") : money(r.amountRupees)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <dl className="grid max-w-sm grid-cols-[1fr_auto] gap-x-6 gap-y-1">
        {report.byMethod.map((m) => (
          <div key={m.method} className="contents">
            <dt>{tm(m.method)}</dt>
            <dd className="text-end tabular-nums">{money(m.amountRupees)}</dd>
          </div>
        ))}
        <dt className="font-semibold">{t("total")}</dt>
        <dd className="text-end font-semibold tabular-nums">
          {money(report.totalRupees)}
        </dd>
      </dl>
      <div className="grid grid-cols-3 gap-8 pt-16">
        {(["preparedBy", "checkedBy", "approvedBy"] as const).map((k) => (
          <p key={k} className="border-t pt-1">
            {t(k)}
          </p>
        ))}
      </div>
    </section>
  );
}
