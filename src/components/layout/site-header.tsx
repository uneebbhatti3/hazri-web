import { useTranslations } from "next-intl";

import { Logo } from "@/components/shared/logo";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

import { HeaderShell } from "./header-shell";
import { LanguageSwitcher } from "./language-switcher";
import { MobileMenu } from "./mobile-menu";
import { NavMenu } from "./nav-menu";
import { barLinks } from "./navigation";

export const NAV_LINK_CLASS =
  "hover:bg-muted hover:text-foreground inline-flex min-h-11 items-center rounded-full px-3.5 text-sm font-medium text-foreground/80 transition-colors aria-expanded:bg-muted";

/** The floating pill navbar. It sits over the top of each page's hero. */
export function SiteHeader() {
  const t = useTranslations("Nav");

  return (
    <HeaderShell>
      <div className="bg-background/95 shadow-card group-data-[scrolled=true]/header:bg-background/80 group-data-[scrolled=true]/header:shadow-float mx-auto flex min-h-16 w-full max-w-6xl items-center gap-2 rounded-full border border-white/60 py-2 ps-5 pe-2 transition-[background-color,box-shadow] duration-300 group-data-[scrolled=true]/header:backdrop-blur-md">
        <Link
          href="/"
          className="me-2 inline-flex min-h-11 items-center rounded-full"
        >
          <Logo />
        </Link>

        <nav aria-label={t("mainLabel")} className="hidden lg:block">
          <ul className="flex items-center">
            <li>
              <NavMenu kind="features" />
            </li>
            <li>
              <NavMenu kind="solutions" />
            </li>
            {barLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={NAV_LINK_CLASS}>
                  {t(link.label)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ms-auto flex items-center gap-1.5">
          <LanguageSwitcher className="hidden lg:flex" />
          <Link href="/login" className={cn(NAV_LINK_CLASS, "max-lg:hidden")}>
            {t("login")}
          </Link>
          <Link
            href="/contact"
            className={cn(
              buttonVariants(),
              "h-11 px-5 text-sm max-[22.5rem]:hidden",
            )}
          >
            {t("bookDemo")}
          </Link>
          <MobileMenu />
        </div>
      </div>
    </HeaderShell>
  );
}
