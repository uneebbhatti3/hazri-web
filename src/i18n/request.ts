import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";

import { routing, type Locale } from "./routing";

const loaders = {
  en: () => import("../../messages/en.json"),
  ur: () => import("../../messages/ur.json"),
} satisfies Record<Locale, () => Promise<{ default: object }>>;

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    timeZone: "Asia/Karachi",
    messages: (await loaders[locale]()).default,
  };
});
