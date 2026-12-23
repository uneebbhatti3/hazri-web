"use client";

import { useTranslations } from "next-intl";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRouter } from "@/i18n/navigation";
import { VIEWS, type View } from "@/lib/mock/staff-shared";

import { staffHref } from "../lib/params";

/** Directory, attendance and leave are three views of one page; the choice lives in ?view=. */
export function ViewNav({ view, pending }: { view: View; pending: number }) {
  const t = useTranslations("Staff.views");
  const router = useRouter();
  return (
    <Tabs
      value={view}
      onValueChange={(v) =>
        router.push(staffHref({}, v as View), { scroll: false })
      }
      className="print:hidden"
    >
      <TabsList>
        {VIEWS.map((v) => (
          <TabsTrigger key={v} value={v}>
            {t(v)}
            {v === "leave" && pending > 0 ? (
              <span className="bg-primary text-primary-foreground ms-1 rounded-full px-1.5 text-xs tabular-nums">
                {pending}
              </span>
            ) : null}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
