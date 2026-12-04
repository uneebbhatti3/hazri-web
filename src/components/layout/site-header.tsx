import { ScrollProgress } from "@/components/motion/scroll-progress";
import { useTranslations } from "next-intl";

import { ContactLink } from "@/components/shared/contact-link";
import { Logo } from "@/components/shared/logo";
import { Link } from "@/i18n/navigation";

import { LanguageSwitcher } from "./language-switcher";
import { MobileMenu } from "./mobile-menu";
import { NavMenu } from "./nav-menu";
import { navMenus } from "./navigation";

const LINK_CLASS =
  "hover:bg-muted inline-flex min-h-11 items-center rounded-md px-3 font-medium";

export function SiteHeader() {
  const t = useTranslations("Nav");

  return (
    <header className="bg-paper sticky top-0 z-10 border-b">
      <div className="mx-auto flex min-h-16 w-full max-w-7xl items-center gap-3 px-5 sm:px-8">
        <Link href="/" className="inline-flex min-h-11 items-center">
          <Logo />
        </Link>

        <nav aria-label={t("mainLabel")} className="ms-6 hidden lg:block">
          <ul className="flex items-center gap-1">
            {navMenus.map((menu) => (
              <li key={menu.label}>
                <NavMenu menu={menu} />
              </li>
            ))}
            <li>
              <Link href="/security" className={LINK_CLASS}>
                {t("security")}
              </Link>
            </li>
          </ul>
        </nav>

        <div className="ms-auto flex items-center gap-2">
          <LanguageSwitcher className="hidden lg:block" />
          <Link href="/login" className={`${LINK_CLASS} max-lg:hidden`}>
            {t("login")}
          </Link>
          <ContactLink className="max-[22.5rem]:hidden">
            {t("contact")}
          </ContactLink>
          <MobileMenu />
        </div>
      </div>
      <ScrollProgress />
    </header>
  );
}
