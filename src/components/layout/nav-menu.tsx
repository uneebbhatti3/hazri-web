"use client";

import { Menu } from "@base-ui/react/menu";
import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";

import type { navMenus } from "./navigation";

export function NavMenu({ menu }: { menu: (typeof navMenus)[number] }) {
  const t = useTranslations("Nav");

  return (
    <Menu.Root>
      <Menu.Trigger className="hover:bg-muted aria-expanded:bg-muted inline-flex min-h-11 items-center gap-1 rounded-md px-3 font-medium">
        {t(menu.label)}
        <ChevronDown aria-hidden="true" className="size-4" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner align="start" sideOffset={6} className="z-20">
          <Menu.Popup className="bg-background min-w-56 rounded-md border p-1.5 shadow-md">
            {menu.links.map((link) => (
              <Menu.LinkItem
                key={link.href}
                closeOnClick
                render={<Link href={link.href} />}
                className="data-highlighted:bg-muted flex min-h-11 items-center rounded-sm px-3"
              >
                {t(link.label)}
              </Menu.LinkItem>
            ))}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
