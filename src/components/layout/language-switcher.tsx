"use client";

import { useLocale, useTranslations } from "next-intl";

import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { cn } from "@/lib/utils";

const LABEL_KEYS = { en: "englishShort", ur: "urduShort" } as const;
const NAME_KEYS = { en: "english", ur: "urdu" } as const;

/** The EN | اردو pill toggle. */
export function LanguageSwitcher({
  className,
  tone = "light",
}: {
  className?: string;
  tone?: "light" | "dark";
}) {
  const t = useTranslations("Common");
  const current = useLocale();
  const pathname = usePathname();

  return (
    <div
      role="group"
      aria-label={t("language")}
      className={cn(
        "flex items-center gap-0.5 rounded-full p-0.5",
        tone === "light"
          ? "bg-muted border"
          : "bg-white/10 ring-1 ring-white/20",
        className,
      )}
    >
      {routing.locales.map((locale) => {
        const active = locale === current;
        return (
          <Link
            key={locale}
            href={pathname}
            locale={locale}
            lang={locale}
            hrefLang={locale}
            aria-current={active ? "true" : undefined}
            aria-label={t(NAME_KEYS[locale])}
            className={cn(
              "inline-flex min-h-11 min-w-11 items-center justify-center rounded-full px-3 font-semibold transition-colors",
              locale === "ur" ? "text-sm" : "text-xs tracking-wide",
              active
                ? tone === "light"
                  ? "bg-foreground text-background"
                  : "text-primary-deep bg-white"
                : tone === "light"
                  ? "text-muted-foreground hover:text-foreground"
                  : "text-white/80 hover:text-white",
            )}
          >
            {t(LABEL_KEYS[locale])}
          </Link>
        );
      })}
    </div>
  );
}
