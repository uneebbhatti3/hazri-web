"use client";

import { useTranslations } from "next-intl";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRouter } from "@/i18n/navigation";

import type { ProfileTab } from "../../lib/params";

/** The profile tabs. The active one lives in ?tab=, and only its content is rendered. */
export function TabNav({
  id,
  tab,
  tabs,
}: {
  id: string;
  tab: ProfileTab;
  tabs: ProfileTab[];
}) {
  const t = useTranslations("Students.profile.tabs");
  const router = useRouter();
  return (
    <Tabs
      value={tab}
      onValueChange={(v) =>
        router.replace(
          v === "overview"
            ? `/students/${id}`
            : `/students/${id}?tab=${String(v)}`,
          { scroll: false },
        )
      }
      className="print:hidden"
    >
      <TabsList>
        {tabs.map((value) => (
          <TabsTrigger key={value} value={value}>
            {t(value)}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
