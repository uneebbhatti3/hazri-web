"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Menu, X } from "lucide-react";
import * as m from "motion/react-m";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { Logo } from "@/components/shared/logo";
import { Button, buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

import { LanguageSwitcher } from "./language-switcher";
import { barLinks, featureLinks, solutionLinks } from "./navigation";

const LINK_CLASS =
  "flex min-h-12 items-center gap-3 rounded-xl px-2 text-base font-medium hover:bg-muted";

/** Full-height navigation sheet for small screens. */
export function MobileMenu() {
  const t = useTranslations("Nav");
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        render={<Button variant="ghost" className="size-11 lg:hidden" />}
        aria-label={t("openMenu")}
      >
        <Menu aria-hidden="true" className="size-6" />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Popup className="bg-background fixed inset-0 z-40 flex flex-col overflow-y-auto overscroll-contain px-5 pb-8 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none">
          <div className="flex min-h-20 items-center justify-between">
            <Dialog.Title className="sr-only">{t("menuTitle")}</Dialog.Title>
            <Logo />
            <Dialog.Close
              render={<Button variant="outline" className="size-11" />}
              aria-label={t("closeMenu")}
            >
              <X aria-hidden="true" className="size-5" />
            </Dialog.Close>
          </div>

          <m.nav
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            aria-label={t("mainLabel")}
            className="flex flex-col gap-6"
          >
            <div>
              <h2 className="text-muted-foreground px-2 pb-1 text-sm font-medium">
                {t("features")}
              </h2>
              <ul>
                {featureLinks.map(({ href, label, icon: Icon }) => (
                  <li key={href}>
                    <Link href={href} onClick={close} className={LINK_CLASS}>
                      <span
                        aria-hidden="true"
                        className="bg-primary-soft text-primary flex size-9 items-center justify-center rounded-lg"
                      >
                        <Icon className="size-4" />
                      </span>
                      {t(label)}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href="/features"
                    onClick={close}
                    className={cn(LINK_CLASS, "text-primary")}
                  >
                    {t("allFeatures")}
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="text-muted-foreground px-2 pb-1 text-sm font-medium">
                {t("solutions")}
              </h2>
              <ul>
                {solutionLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={close}
                      className={LINK_CLASS}
                    >
                      {t(link.label)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <ul className="border-t pt-3">
              {[...barLinks, { href: "/login", label: "login" } as const].map(
                (link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={close}
                      className={LINK_CLASS}
                    >
                      {t(link.label)}
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </m.nav>

          <div className="mt-auto flex flex-col gap-4 pt-8">
            <LanguageSwitcher className="self-start" />
            <Link
              href="/contact"
              onClick={close}
              className={buttonVariants({ size: "touch" })}
            >
              {t("bookDemo")}
            </Link>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
