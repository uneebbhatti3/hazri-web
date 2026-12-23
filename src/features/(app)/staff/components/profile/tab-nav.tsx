"use client";

import { useTranslations } from "next-intl";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRouter } from "@/i18n/navigation";
import type { ProfileTab } from "@/lib/mock/staff-shared";

import { profileHref } from "../../lib/params";

/** The profile tabs. The active one lives in ?tab=, and only its content is rendered. */
export function TabNav({
  id,
  tab,
  tabs,
}: {
  id: string;
  tab: ProfileTab;
  tabs: readonly ProfileTab[];
}) {
  const t = useTranslations("Staff.profile.tabs");
  const router = useRouter();
  return (
    <Tabs
      value={tab}
      onValueChange={(v) =>
        router.replace(profileHref(id, v as ProfileTab), { scroll: false })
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
