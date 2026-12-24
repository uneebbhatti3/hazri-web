import { getTranslations } from "next-intl/server";

import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { Logo } from "@/components/shared/logo";
import { Link } from "@/i18n/navigation";
import { resolvePageLocale } from "@/i18n/page";

// Onboarding has no sidebar and no app shell: the logo, the language, a way out, and the page.
export default async function OnboardingLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const locale = await resolvePageLocale(params);
  const t = await getTranslations({ locale, namespace: "Onboarding" });
  return (
    <div className="bg-background flex min-h-svh flex-col">
      <header className="flex items-center justify-between gap-3 border-b px-4 py-3 md:px-6">
        <Link href="/" aria-label={t("home")}>
          <Logo />
        </Link>
        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          <Link href="/" className="text-sm underline">
            {t("saveExit")}
          </Link>
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}
