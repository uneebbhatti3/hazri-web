import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";

import type { Locale } from "@/i18n/routing";

import { INITIAL_MARKS, SAMPLE_STUDENTS } from "../fixtures/register";

import { PreviewCaption } from "./preview-caption";
import { StatusMark } from "./status-mark";

async function RegisterSheet({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "Register" });

  return (
    <div
      lang={locale}
      dir={locale === "ur" ? "rtl" : "ltr"}
      className="bg-paper min-w-0 rounded-lg border"
    >
      <table className="w-full">
        <caption className="border-b p-4 text-start text-lg font-semibold">
          {t("heading")}
        </caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">{t("roll")}</th>
            <th scope="col">{t("name")}</th>
            <th scope="col">{t("status")}</th>
          </tr>
        </thead>
        <tbody>
          {SAMPLE_STUDENTS.slice(0, 5).map((student) => {
            const status = INITIAL_MARKS[student.id];
            return (
              <tr key={student.id} className="h-14 border-b last:border-b-0">
                <td className="text-muted-foreground w-10 ps-4 tabular-nums">
                  {student.roll}
                </td>
                <th scope="row" className="text-start font-medium">
                  {t(`names.${student.id}`)}
                </th>
                <td className="pe-4">
                  <span className="flex items-center justify-end gap-2">
                    <StatusMark status={status} />
                    {t(`statuses.${status}`)}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function BilingualRegister() {
  const t = useTranslations("Preview");

  return (
    <div>
      <div
        role="group"
        aria-label={t("bilingual")}
        className="grid gap-4 md:grid-cols-2"
      >
        <RegisterSheet locale="en" />
        <RegisterSheet locale="ur" />
      </div>
      <PreviewCaption />
    </div>
  );
}
