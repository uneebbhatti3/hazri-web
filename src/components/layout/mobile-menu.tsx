"use client";

import * as m from "motion/react-m";
import { Dialog } from "@base-ui/react/dialog";
import { Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { ContactLink } from "@/components/shared/contact-link";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

import { LanguageSwitcher } from "./language-switcher";
import { navMenus } from "./navigation";

const LINK_CLASS = "flex min-h-12 items-center text-lg";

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
        <Dialog.Popup className="bg-paper fixed inset-0 z-30 flex flex-col overflow-y-auto overscroll-contain px-5 pb-8 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none">
          <div className="flex min-h-16 items-center justify-between">
            <Dialog.Title className="text-lg font-semibold">
              {t("menuTitle")}
            </Dialog.Title>
            <Dialog.Close
              render={<Button variant="ghost" className="size-11" />}
              aria-label={t("closeMenu")}
            >
              <X aria-hidden="true" className="size-6" />
            </Dialog.Close>
          </div>

          <m.nav
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            aria-label={t("mainLabel")}
            className="flex flex-col gap-6"
          >
            {navMenus.map((menu) => (
              <div key={menu.label} className="border-t pt-4">
                <h2 className="text-muted-foreground text-sm font-medium">
                  {t(menu.label)}
                </h2>
                <ul>
                  {menu.links.map((link) => (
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
            ))}
            <ul className="border-t pt-2">
              <li>
                <Link href="/security" onClick={close} className={LINK_CLASS}>
                  {t("security")}
                </Link>
              </li>
              <li>
                <Link href="/login" onClick={close} className={LINK_CLASS}>
                  {t("login")}
                </Link>
              </li>
            </ul>
          </m.nav>

          <div className="mt-auto flex flex-col gap-4 border-t pt-5">
            <LanguageSwitcher />
            <ContactLink onClick={close}>{t("contact")}</ContactLink>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
