import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

const TONES = {
  soft: "bg-primary-soft text-primary",
  solid: "bg-primary text-primary-foreground shadow-glow",
  white: "bg-background text-primary border shadow-card",
  glass: "bg-white/15 text-white ring-1 ring-white/30",
} as const;

const SIZES = {
  sm: "size-9 [&>svg]:size-4",
  md: "size-11 [&>svg]:size-5",
  lg: "size-14 [&>svg]:size-6",
} as const;

export function IconTile({
  icon: Icon,
  tone = "soft",
  size = "md",
  className,
}: {
  icon: LucideIcon;
  tone?: keyof typeof TONES;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-xl",
        TONES[tone],
        SIZES[size],
        className,
      )}
    >
      <Icon />
    </span>
  );
}
