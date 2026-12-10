import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";

import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { siteConfig } from "@/config/site";
import { requireSession, SignOutButton } from "@/features/auth";
import { routing } from "@/i18n/routing";

// The session check reads request cookies, so this segment blocks.
export const instant = false;

// App shell for logged-in users. The API is the real authority on access;
// this guard only sends signed-out visitors to /login.
export default async function AppLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  await requireSession(locale);

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between border-b px-6 py-3">
        <span className="font-semibold">{siteConfig.name}</span>
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <SignOutButton />
        </div>
      </header>
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
