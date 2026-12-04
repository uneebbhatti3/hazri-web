import { Mail, MapPin } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { Logo } from "@/components/shared/logo";
import { buttonVariants } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { getPathname, Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

import { LanguageSwitcher } from "./language-switcher";
import {
  companyLinks,
  featureLinks,
  legalLinks,
  solutionLinks,
} from "./navigation";

const COLUMNS = [
  { title: "features", links: featureLinks },
  { title: "solutions", links: solutionLinks },
  { title: "company", links: companyLinks },
  { title: "legal", links: legalLinks },
] as const;

const FOOT_LINK =
  "inline-flex min-h-10 items-center text-sm text-white/80 transition-colors hover:text-white";

async function CurrentYear() {
  "use cache";
  return new Date().getFullYear();
}

/** The closing call to action: a white card overlapping the footer's top edge. */
function FooterCta() {
  const t = useTranslations("Footer.cta");
  const locale = useLocale() as Locale;
  const contactPath = getPathname({ href: "/contact", locale });

  return (
    <div className="card-surface shadow-float sky-soft text-foreground relative mx-auto grid max-w-6xl gap-6 overflow-hidden p-6 sm:p-10 md:grid-cols-[1.2fr_1fr] md:items-center [&>*]:min-w-0">
      <div className="flex flex-col gap-3">
        <h2 className="title-heading text-[clamp(1.75rem,1.3rem+1.6vw,2.5rem)]">
          {t.rich("title", {
            hl: (chunks) => <span className="text-primary">{chunks}</span>,
          })}
        </h2>
        <p className="text-muted-foreground max-w-md text-pretty">
          {t("text")}
        </p>
      </div>
      <form
        action={contactPath}
        method="get"
        className="bg-background flex flex-col gap-2 rounded-2xl border p-2 sm:flex-row sm:rounded-full"
      >
        <label htmlFor="footer-email" className="sr-only">
          {t("emailLabel")}
        </label>
        <input
          id="footer-email"
          name="email"
          type="email"
          autoComplete="email"
          dir="ltr"
          placeholder={t("emailPlaceholder")}
          className="placeholder:text-muted-foreground min-h-11 min-w-0 flex-1 rounded-full bg-transparent px-4 text-start outline-none rtl:text-end"
        />
        <button type="submit" className={cn(buttonVariants(), "h-11 px-5")}>
          {t("button")}
        </button>
      </form>
    </div>
  );
}

export function SiteFooter() {
  const t = useTranslations("Footer");
  const nav = useTranslations("Nav");
  const { hello, security } = siteConfig.contact;

  return (
    <footer className="mt-16 bg-[linear-gradient(to_bottom,transparent_7rem,var(--primary-deep)_7rem)] text-white">
      <div className="px-5 sm:px-8">
        <FooterCta />
      </div>

      <div className="mx-auto w-full max-w-6xl px-5 pt-16 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_3fr]">
          <div className="flex flex-col items-start gap-4">
            <Logo tone="white" />
            <p className="max-w-xs text-sm text-white/80">{t("tagline")}</p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-5">
            {COLUMNS.filter((column) => column.links.length > 0).map(
              (column) => (
                <nav key={column.title} aria-label={nav(column.title)}>
                  <h2 className="pb-2 text-sm font-semibold">
                    {nav(column.title)}
                  </h2>
                  <ul>
                    {column.links.map((link) => (
                      <li key={link.href}>
                        <Link href={link.href} className={FOOT_LINK}>
                          {nav(link.label)}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              ),
            )}
            <div>
              <h2 className="pb-2 text-sm font-semibold">
                {t("contactTitle")}
              </h2>
              <ul>
                <li>
                  <a
                    href={`mailto:${hello}`}
                    className={cn(FOOT_LINK, "gap-2")}
                  >
                    <Mail aria-hidden="true" className="size-4 shrink-0" />
                    <bdi dir="ltr">{hello}</bdi>
                  </a>
                </li>
                <li className={cn(FOOT_LINK, "gap-2")}>
                  <MapPin aria-hidden="true" className="size-4 shrink-0" />
                  {t("city")}
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/15 py-6 text-sm text-white/80 md:flex-row md:items-center md:justify-between">
          <p>
            © <CurrentYear /> {siteConfig.name}. {t("rights")}
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <a href={`mailto:${hello}`} className={FOOT_LINK}>
              {t("contact")}
            </a>
            <a href={`mailto:${security}`} className={FOOT_LINK}>
              {t("securityContact")}
            </a>
            <LanguageSwitcher tone="dark" />
          </div>
        </div>
      </div>

      <div aria-hidden="true" className="overflow-hidden">
        <p
          lang="en"
          dir="ltr"
          className="-mb-[0.32em] text-center text-[clamp(6rem,26vw,22rem)] leading-[0.8] font-semibold tracking-[-0.06em] text-white/[0.08] select-none"
        >
          {siteConfig.name.toUpperCase()}
        </p>
      </div>
    </footer>
  );
}
