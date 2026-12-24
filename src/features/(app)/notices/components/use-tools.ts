"use client";

import { useFormatter, useLocale, useTranslations } from "next-intl";

import type { Detail, Locale } from "@/lib/mock/notices-shared";

import { audienceText } from "../lib/audience";
import {
  circularHtml,
  fillWindow,
  openWindow,
  shareText,
  whatsappHref,
} from "../lib/tools";
import * as service from "../services/notices.service";

/** Print, copy and WhatsApp for a notice. Nothing here sends anything. */
export function useNoticeTools() {
  const locale = useLocale();
  const format = useFormatter();
  const t = useTranslations("Notices");
  const tp = useTranslations("Notices.print");
  const ts = useTranslations("School.titles");

  const load = async (id: string) => {
    const [d, head] = await Promise.all([
      service.getNotice(id),
      service.getLetterhead(),
    ]);
    return d ? { d, head } : null;
  };
  const dateOf = (d: Detail) =>
    format.dateTime(new Date(d.publishAt ?? d.createdAt), {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Asia/Karachi",
    });

  return {
    async print(id: string, mode: Locale | "both") {
      const w = openWindow();
      const got = await load(id);
      if (!got) return w?.close();
      const { d, head } = got;
      fillWindow(
        w,
        circularHtml(
          d,
          mode,
          head,
          {
            notice: tp("notice"),
            circular: tp("circular"),
            ref: tp("ref"),
            date: tp("date"),
            to: tp("to"),
            subject: tp("subject"),
            principal: ts(head.school.signatory.title),
            audience: "",
            urdu: "",
          },
          dateOf(d),
          audienceText(d.audience, (k, v) => t(k as never, v as never)),
          mode === "ur" ? "rtl" : "ltr",
        ),
      );
    },
    async copy(id: string) {
      const got = await load(id);
      if (!got) return false;
      await navigator.clipboard.writeText(
        shareText(got.d, locale, got.head.school.name),
      );
      return true;
    },
    async whatsapp(id: string) {
      const w = openWindow();
      const got = await load(id);
      if (!got || !w) return w?.close();
      w.location.href = whatsappHref(
        shareText(got.d, locale, got.head.school.name),
      );
    },
  };
}
