import { useTranslations } from "next-intl";

import { Logo } from "@/components/shared/logo";
import { Tick } from "@/components/shared/tick";
import { siteConfig } from "@/config/site";
import { Link } from "@/i18n/navigation";

import { LanguageSwitcher } from "./language-switcher";
import {
  audienceLinks,
  companyLinks,
  legalLinks,
  productLinks,
} from "./navigation";

const COLUMNS = [
  { title: "product", links: productLinks },
  { title: "audiences", links: audienceLinks },
  { title: "company", links: companyLinks },
  { title: "legal", links: legalLinks },
] as const;

export function SiteFooter() {
  const t = useTranslations("Footer");
  const nav = useTranslations("Nav");
  const { hello, security } = siteConfig.contact;

  return (
    <footer className="bg-background border-t">
      <div className="mx-auto w-full max-w-7xl px-5 py-12 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_3fr]">
          <div className="flex flex-col items-start gap-4">
            <Logo />
            <p className="flex max-w-xs items-start gap-2">
              <Tick className="text-primary mt-1" />
              {t("tagline")}
            </p>
            <LanguageSwitcher />
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {COLUMNS.filter((column) => column.links.length > 0).map(
              (column) => (
                <nav key={column.title} aria-label={nav(column.title)}>
                  <h2 className="text-muted-foreground border-b pb-2 text-sm font-medium">
                    {nav(column.title)}
                  </h2>
                  <ul className="pt-2">
                    {column.links.map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          className="inline-flex min-h-11 items-center hover:underline"
                        >
                          {nav(link.label)}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              ),
            )}
          </div>
        </div>

        <dl className="mt-10 flex flex-col gap-x-10 border-t pt-6 text-sm sm:flex-row">
          {[
            { term: t("contact"), email: hello },
            { term: t("securityContact"), email: security },
          ].map(({ term, email }) => (
            <div key={email} className="flex flex-wrap items-center gap-2">
              <dt className="text-muted-foreground">{term}</dt>
              <dd>
                <a
                  href={`mailto:${email}`}
                  className="text-primary inline-flex min-h-11 items-center underline underline-offset-4"
                >
                  <bdi dir="ltr">{email}</bdi>
                </a>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </footer>
  );
}
