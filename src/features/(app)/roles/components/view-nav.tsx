"use client";

import { useTranslations } from "next-intl";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRouter } from "@/i18n/navigation";
import { VIEWS, type View } from "@/lib/mock/roles-shared";

import { rolesHref } from "../lib/params";

/** Roles, matrix, people and activity are four views of one page; the choice lives in ?view=. */
export function ViewNav({ view }: { view: View }) {
  const t = useTranslations("Roles.views");
  const router = useRouter();
  return (
    <Tabs
      value={view}
      onValueChange={(v) => {
        const next = VIEWS.find((x) => x === v);
        if (next)
          router.push(rolesHref({ view: next === "roles" ? "" : next }), {
            scroll: false,
          });
      }}
      className="print:hidden"
    >
      <TabsList>
        {VIEWS.map((v) => (
          <TabsTrigger key={v} value={v}>
            {t(v)}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
