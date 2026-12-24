import { getFormatter, getLocale, getTranslations } from "next-intl/server";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { currentRoleId } from "@/config/permissions";
import { ReportCardDocument } from "@/features/(app)/exams";
import { ChallanSheet, ReceiptSheet } from "@/features/(app)/fees";
import { circularHtml } from "@/features/(app)/notices";
import { now } from "@/lib/mock/clock";
import { getBranding, getPreviewBank } from "@/lib/mock/school-profile";

import {
  cardSpecimen,
  challanSpecimen,
  noticeSpecimen,
  receiptSpecimen,
} from "../lib/specimens";

import { DocumentsTabs } from "./documents-tabs";

/**
 * What the school's documents look like with the current profile. The challan,
 * receipt and report card are the real print layouts; the bank block shows only to a role that may see it.
 */
export async function DocumentsPreview() {
  const [school, bank, t, tn, ts, format, locale] = await Promise.all([
    getBranding(),
    getPreviewBank(currentRoleId),
    getTranslations("School.docs"),
    getTranslations("Notices.print"),
    getTranslations("School.titles"),
    getFormatter(),
    getLocale(),
  ]);
  const today = now().date;
  const notice = noticeSpecimen(today);
  const labels = {
    notice: tn("notice"),
    circular: tn("circular"),
    ref: tn("ref"),
    date: tn("date"),
    to: tn("to"),
    subject: tn("subject"),
    principal: ts(school.signatory.title),
    audience: "",
    urdu: "",
  };
  const date = format.dateTime(new Date(`${today}T12:00:00Z`), {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  const html = (mode: "en" | "ur" | "both") =>
    circularHtml(
      notice,
      mode,
      { school, now: "" },
      labels,
      date,
      t("to"),
      locale === "ur" ? "rtl" : "ltr",
      false,
    );
  return (
    <Card id="documents">
      <CardHeader>
        <CardTitle className="text-base">{t("title")}</CardTitle>
      </CardHeader>
      <CardContent>
        <DocumentsTabs
          circular={{ en: html("en"), ur: html("ur"), both: html("both") }}
          challan={
            <ChallanSheet
              detail={challanSpecimen(today.slice(0, 7), today)}
              school={school}
              bank={bank}
            />
          }
          receipt={
            <ReceiptSheet receipt={receiptSpecimen(today)} school={school} />
          }
          card={<ReportCardDocument card={cardSpecimen(school, today)} />}
        />
      </CardContent>
    </Card>
  );
}
