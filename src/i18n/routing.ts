import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "ur"],
  defaultLocale: "en",
  // English lives at "/", Urdu at "/ur".
  localePrefix: "as-needed",
});

export type Locale = (typeof routing.locales)[number];

const RTL_LOCALES: readonly Locale[] = ["ur"];

export function getDirection(locale: Locale): "ltr" | "rtl" {
  return RTL_LOCALES.includes(locale) ? "rtl" : "ltr";
}
