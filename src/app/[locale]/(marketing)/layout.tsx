import { MotionProvider } from "@/components/motion/motion-provider";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { SkipLink } from "@/components/layout/skip-link";
import { JsonLd } from "@/components/shared/json-ld";
import { siteConfig } from "@/config/site";
import { routing } from "@/i18n/routing";
import { localeUrl } from "@/lib/seo";

const MAIN_ID = "main";

export default async function MarketingLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return (
    <MotionProvider>
      <SkipLink targetId={MAIN_ID} />
      <SiteHeader />
      <main id={MAIN_ID} tabIndex={-1} className="flex-1">
        {children}
      </main>
      <SiteFooter />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              name: siteConfig.name,
              url: siteConfig.url,
              email: siteConfig.contact.hello,
              logo: `${siteConfig.url}/logo.png`,
            },
            {
              "@type": "WebSite",
              name: siteConfig.name,
              url: localeUrl(locale, "/"),
              inLanguage: locale,
            },
          ],
        }}
      />
    </MotionProvider>
  );
}
