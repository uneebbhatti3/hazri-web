import type { LucideIcon } from "lucide-react";
import type { CSSProperties } from "react";

import { cn } from "@/lib/utils";

const ICON_TONES = {
  blue: "bg-primary-soft text-primary",
  green: "bg-success/10 text-success",
  amber: "bg-warning/10 text-warning",
} as const;

/**
 * A small floating card showing one event. The caller positions it; a slight
 * tilt is allowed and mirrors in RTL through `tilt`.
 */
export function FloatingChip({
  icon: Icon,
  title,
  detail,
  tone = "blue",
  tilt = 0,
  className,
}: {
  icon: LucideIcon;
  title: string;
  detail?: string;
  tone?: keyof typeof ICON_TONES;
  /** Degrees, 1 to 3. Positive leans clockwise in LTR. */
  tilt?: number;
  className?: string;
}) {
  return (
    <div
      style={{ "--tilt": `${tilt}deg` } as CSSProperties}
      className={cn(
        "bg-background/95 shadow-float flex items-center gap-3 rounded-lg border p-3 pe-4 text-start backdrop-blur",
        "rotate-(--tilt) rtl:-rotate-(--tilt)",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex size-9 shrink-0 items-center justify-center rounded-md [&>svg]:size-4",
          ICON_TONES[tone],
        )}
      >
        <Icon />
      </span>
      <span className="flex min-w-0 flex-col leading-tight">
        <span className="text-sm font-semibold">{title}</span>
        {detail ? (
          <span className="text-muted-foreground text-xs">{detail}</span>
        ) : null}
      </span>
    </div>
  );
}
