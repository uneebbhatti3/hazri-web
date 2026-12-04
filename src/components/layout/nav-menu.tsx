"use client";

import { Menu } from "@base-ui/react/menu";
import { ArrowRight, ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";

import { featureLinks, solutionLinks } from "./navigation";

const TRIGGER =
  "hover:bg-muted hover:text-foreground aria-expanded:bg-muted inline-flex min-h-11 items-center gap-1 rounded-full px-3.5 text-sm font-medium text-foreground/80";
const POPUP =
  "bg-background shadow-float origin-(--transform-origin) rounded-2xl border p-2 transition-[opacity,scale] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none";
const ITEM =
  "data-highlighted:bg-muted flex min-h-11 items-start gap-3 rounded-xl p-2.5 outline-none";

/** The Features mega menu and the Solutions menu. */
export function NavMenu({ kind }: { kind: "features" | "solutions" }) {
  const t = useTranslations("Nav");
  const links = kind === "features" ? featureLinks : solutionLinks;

  return (
    <Menu.Root>
      <Menu.Trigger className={TRIGGER}>
        {t(kind)}
        <ChevronDown
          aria-hidden="true"
          className="size-4 transition-transform in-aria-expanded:rotate-180"
        />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner align="start" sideOffset={14} className="z-30">
          <Menu.Popup
            className={
              kind === "features"
                ? `${POPUP} grid w-[46rem] grid-cols-[1fr_1fr_15rem] gap-1`
                : `${POPUP} w-80`
            }
          >
            {links.map((link) => {
              const Icon = "icon" in link ? link.icon : null;
              return (
                <Menu.LinkItem
                  key={link.href}
                  closeOnClick
                  render={<Link href={link.href} />}
                  className={ITEM}
                >
                  {Icon ? (
                    <span
                      aria-hidden="true"
                      className="bg-primary-soft text-primary flex size-9 shrink-0 items-center justify-center rounded-lg"
                    >
                      <Icon className="size-4" />
                    </span>
                  ) : null}
                  <span className="flex flex-col leading-snug">
                    <span className="text-sm font-semibold">
                      {t(link.label)}
                    </span>
                    <span className="text-muted-foreground text-xs">
                      {t(`desc.${link.label}`)}
                    </span>
                  </span>
                </Menu.LinkItem>
              );
            })}
            {kind === "features" ? (
              <>
                <Menu.LinkItem
                  closeOnClick
                  render={<Link href="/features" />}
                  className={`${ITEM} text-primary items-center text-sm font-semibold`}
                >
                  {t("allFeatures")}
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 rtl:rotate-180"
                  />
                </Menu.LinkItem>
                <Menu.LinkItem
                  closeOnClick
                  render={<Link href="/contact" />}
                  className="bg-primary text-primary-foreground data-highlighted:bg-primary-hover col-start-3 row-span-4 row-start-1 flex flex-col justify-between gap-4 rounded-xl bg-[radial-gradient(120%_80%_at_80%_0%,rgb(255_255_255/0.2),transparent_60%)] p-4 outline-none"
                >
                  <span
                    aria-hidden="true"
                    className="bg-background text-foreground flex flex-col gap-2 rounded-lg p-3 text-xs shadow-sm"
                  >
                    <span className="flex items-center justify-between">
                      <span className="text-muted-foreground">5-A</span>
                      <span className="text-success font-semibold">
                        32 / 34
                      </span>
                    </span>
                    <span className="bg-muted h-1.5 overflow-hidden rounded-full">
                      <span className="bg-primary block h-full w-[94%] rounded-full" />
                    </span>
                    <span className="flex items-center justify-between">
                      <span className="text-muted-foreground">6-B</span>
                      <span className="text-success font-semibold">
                        35 / 36
                      </span>
                    </span>
                    <span className="bg-muted h-1.5 overflow-hidden rounded-full">
                      <span className="bg-primary block h-full w-[97%] rounded-full" />
                    </span>
                  </span>
                  <span className="flex flex-col gap-1">
                    <span className="text-sm font-semibold">
                      {t("previewTitle")}
                    </span>
                    <span className="text-xs text-white/85">
                      {t("previewText")}
                    </span>
                    <span className="mt-1 inline-flex items-center gap-1 text-sm font-semibold">
                      {t("bookDemo")}
                      <ArrowRight
                        aria-hidden="true"
                        className="size-4 rtl:rotate-180"
                      />
                    </span>
                  </span>
                </Menu.LinkItem>
              </>
            ) : null}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
