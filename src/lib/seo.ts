import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";

import { siteConfig } from "@/config/site";
import { routing, type Locale } from "@/i18n/routing";

export type PageKey =
  | "features"
  | "attendance"
  | "fees"
  | "exams"
  | "students"
  | "timetable"
  | "notices"
  | "parentApp"
  | "owners"
  | "teachers"
  | "adminStaff"
  | "contact"
  | "security"
  | "about"
  | "pricing"
  | "privacy"
  | "terms"
  | "styleguide"
  | "login"
  | "signup";

/** Only the production host may be indexed. Staging and previews may not. */
export const isIndexableHost =
  new URL(process.env.NEXT_PUBLIC_APP_URL as string).host === siteConfig.domain;

export function localeUrl(locale: Locale, path: string) {
  const prefix = locale === routing.defaultLocale ? "" : `/${locale}`;
  const suffix = path === "/" ? "" : path;
  return `${siteConfig.url}${prefix}${suffix}`;
}

export function languageAlternates(path: string) {
  return {
    en: localeUrl("en", path),
    ur: localeUrl("ur", path),
    "x-default": localeUrl(routing.defaultLocale, path),
  };
}

type Options = { index?: boolean; follow?: boolean };

export async function buildMetadata(
  params: Promise<{ locale: string }>,
  path: string,
  page: PageKey | null,
  { index = true, follow = false }: Options = {},
): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};

  const t = await getTranslations({ locale, namespace: "Metadata" });
  const name = siteConfig.name;
  const title = page ? t(`pages.${page}.title`) : t("title", { name });
  const description = page ? t(`pages.${page}.description`) : t("description");
  const fullTitle = page ? `${title} | ${name}` : title;
  const image = {
    url: `/og/${locale}.png`,
    width: 1200,
    height: 630,
    alt: t("ogAlt", { name }),
  };

  return {
    metadataBase: new URL(siteConfig.url),
    title: page ? title : { absolute: title },
    description,
    alternates: {
      canonical: localeUrl(locale, path),
      languages: languageAlternates(path),
    },
    openGraph: {
      type: "website",
      siteName: name,
      title: fullTitle,
      description,
      url: localeUrl(locale, path),
      locale: locale === "ur" ? "ur_PK" : "en_PK",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [image],
    },
    robots: index && isIndexableHost ? undefined : { index: false, follow },
  };
}
