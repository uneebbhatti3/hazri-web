import { CalendarClock, CircleDashed, Hammer } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

import type { ProductPhase } from "../types";

const PHASES = {
  building: { icon: Hammer, className: "border-primary text-primary" },
  next: { icon: CalendarClock, className: "border-info text-info" },
  later: {
    icon: CircleDashed,
    className: "border-input border-dashed text-muted-foreground",
  },
} as const;

export function StatusChip({
  phase,
  className,
}: {
  phase: ProductPhase;
  className?: string;
}) {
  const t = useTranslations("Status");
  const { icon: Icon, className: tone } = PHASES[phase];

  return (
    <span
      className={cn(
        "bg-background inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-sm font-medium",
        tone,
        className,
      )}
    >
      <Icon aria-hidden="true" className="size-3.5" />
      {t(phase)}
    </span>
  );
}
