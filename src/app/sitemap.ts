import type { MetadataRoute } from "next";

import { siteFlags } from "@/config/site";
import { routing } from "@/i18n/routing";
import { languageAlternates, localeUrl } from "@/lib/seo";

const PATHS = [
  "/",
  "/features",
  "/features/attendance",
  "/features/fees",
  "/for/principals",
  "/for/teachers",
  "/for/parents",
  "/security",
  "/about",
  ...(siteFlags.pricingPublished ? ["/pricing"] : []),
  ...(siteFlags.legalPublished ? ["/privacy", "/terms"] : []),
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PATHS.flatMap((path) =>
    routing.locales.map((locale) => ({
      url: localeUrl(locale, path),
      alternates: { languages: languageAlternates(path) },
    })),
  );
}
