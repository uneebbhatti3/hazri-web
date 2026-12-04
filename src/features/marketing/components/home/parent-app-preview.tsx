"use client";

import { NextIntlClientProvider, type AbstractIntlMessages } from "next-intl";

import { ParentApp } from "../product-ui/parent-app";

/** The parent app rendered in a fixed language, whatever the page language. */
export function ParentAppPreview({
  locale,
  messages,
}: {
  locale: "en" | "ur";
  messages: AbstractIntlMessages;
}) {
  return (
    <div lang={locale} dir={locale === "ur" ? "rtl" : "ltr"} className="h-full">
      <NextIntlClientProvider locale={locale} messages={messages}>
        <ParentApp />
      </NextIntlClientProvider>
    </div>
  );
}
