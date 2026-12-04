"use client";

import { useLocale, useTranslations } from "next-intl";

import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { cn } from "@/lib/utils";

const LABEL_KEYS = { en: "english", ur: "urdu" } as const;

export function LanguageSwitcher({ className }: { className?: string }) {
  const t = useTranslations("Common");
  const current = useLocale();
  const pathname = usePathname();

  return (
    <div role="group" aria-label={t("language")} className={className}>
      <ul className="flex items-center">
        {routing.locales.map((locale, index) => (
          <li key={locale} className="flex items-center">
            {index > 0 ? (
              <span aria-hidden="true" className="bg-border h-4 w-px" />
            ) : null}
            <Link
              href={pathname}
              locale={locale}
              lang={locale}
              hrefLang={locale}
              aria-current={locale === current ? "true" : undefined}
              className={cn(
                "inline-flex min-h-11 min-w-11 items-center justify-center px-2.5",
                locale === "ur" ? "text-base" : "text-sm",
                locale === current
                  ? "decoration-highlight font-semibold underline decoration-2 underline-offset-8"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {t(LABEL_KEYS[locale])}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
