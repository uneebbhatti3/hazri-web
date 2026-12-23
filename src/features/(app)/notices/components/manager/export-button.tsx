"use client";

import { Download } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { pick, refLabel, type Filters } from "@/lib/mock/notices-shared";

import { audienceText } from "../../lib/audience";
import { downloadCsv } from "../../lib/csv";
import { exportNotices } from "../../services/notices.service";

/** Every notice that matches the filters, not only the page on screen. */
export function ExportButton({ filters }: { filters: Filters }) {
  const t = useTranslations("Notices.table");
  const tt = useTranslations("Notices");
  const locale = useLocale();
  const format = useFormatter();
  return (
    <Button
      variant="outline"
      onClick={async () => {
        const rows = await exportNotices(filters);
        downloadCsv("notices.csv", [
          [
            t("ref"),
            t("titleCol"),
            t("category"),
            t("audience"),
            t("status"),
            t("date"),
            t("reach"),
            t("readRate"),
            t("creator"),
          ],
          ...rows.map((r) => [
            refLabel(r.ref),
            pick(r.title, locale).text,
            tt(`categories.${r.category}` as never),
            audienceText(r.audience, (k, v) => tt(k as never, v as never)),
            tt(`statuses.${r.status}`),
            r.publishAt
              ? format.dateTime(new Date(r.publishAt), {
                  dateStyle: "medium",
                  timeZone: "Asia/Karachi",
                })
              : "",
            r.reach,
            r.readRate === null ? "" : Math.round(r.readRate * 100),
            r.createdBy,
          ]),
        ]);
      }}
    >
      <Download aria-hidden="true" />
      {tt("header.export")}
    </Button>
  );
}
