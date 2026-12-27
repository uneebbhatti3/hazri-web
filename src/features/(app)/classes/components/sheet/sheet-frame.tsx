"use client";

import { useDirection } from "@base-ui/react/direction-provider";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRouter } from "@/i18n/navigation";

import { SHEET_TABS, classesHref, type SheetTab } from "../../lib/filters";

/**
 * The section sheet. Open or closed is the ?section= param, so the back button closes it.
 * Switching tabs sets ?tab=, and only the active tab's content is rendered by the server.
 */
export function SheetFrame({
  tab,
  title,
  children,
}: {
  tab: SheetTab;
  /** Server-rendered title with its own loading state. */
  title: React.ReactNode;
  children: React.ReactNode;
}) {
  const t = useTranslations("Classes.sheet");
  const router = useRouter();
  const params = useSearchParams();
  const side = useDirection() === "rtl" ? "left" : "right";
  const rest = Object.fromEntries(
    [...params.entries()].filter(([k]) => k !== "section" && k !== "tab"),
  );

  return (
    <Sheet
      open
      onOpenChange={(open) => {
        if (!open) router.push(classesHref(rest), { scroll: false });
      }}
    >
      <SheetContent
        side={side}
        className="gap-0 overflow-y-auto data-[side=left]:w-full data-[side=right]:w-full data-[side=left]:sm:w-2/3 data-[side=left]:sm:max-w-none data-[side=right]:sm:w-2/3 data-[side=right]:sm:max-w-none"
      >
        <SheetHeader>
          <SheetTitle render={<div />}>{title}</SheetTitle>
          <SheetDescription className="sr-only">
            {t("description")}
          </SheetDescription>
        </SheetHeader>
        <Tabs
          value={tab}
          onValueChange={(value) =>
            router.push(
              classesHref({
                ...rest,
                section: params.get("section"),
                tab: value === "overview" ? null : String(value),
              }),
              { scroll: false },
            )
          }
          className="px-4"
        >
          <TabsList className="w-full overflow-x-auto">
            {SHEET_TABS.map((value) => (
              <TabsTrigger key={value} value={value}>
                {t(`tabs.${value}`)}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <div className="p-4">{children}</div>
      </SheetContent>
    </Sheet>
  );
}
