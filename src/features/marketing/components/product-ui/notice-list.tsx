import { CalendarDays, Megaphone, Shirt, FlaskConical } from "lucide-react";
import { useTranslations } from "next-intl";

import { AnimatedList } from "@/components/ui/animated-list";
import { cn } from "@/lib/utils";

import { NOTICE_IDS, NOTICE_READS } from "../../fixtures/product";

const ICONS = {
  n1: Megaphone,
  n2: Shirt,
  n3: FlaskConical,
  n4: CalendarDays,
} as const;

/** Notices arriving one after another, newest on top. */
export function NoticeList({ className }: { className?: string }) {
  const t = useTranslations("Product.notices");

  return (
    <AnimatedList delay={1400} className={cn("w-full gap-2.5", className)}>
      {NOTICE_IDS.map((id) => {
        const Icon = ICONS[id];
        return (
          <div
            key={id}
            className="bg-background text-foreground shadow-card flex w-full items-start gap-3 rounded-lg border p-3 text-start"
          >
            <span
              aria-hidden="true"
              className="bg-primary-soft text-primary flex size-9 shrink-0 items-center justify-center rounded-md"
            >
              <Icon className="size-4" />
            </span>
            <span className="min-w-0 leading-snug">
              <span className="block text-sm font-semibold">
                {t(`${id}.title`)}
              </span>
              <span className="text-muted-foreground block text-xs">
                {t(`${id}.meta`)} · {t("read", { count: NOTICE_READS[id] })}
              </span>
            </span>
          </div>
        );
      })}
    </AnimatedList>
  );
}
