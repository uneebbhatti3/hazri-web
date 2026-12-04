import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const TONES = {
  soft: "bg-primary-soft text-primary",
  white: "bg-background text-foreground border shadow-card",
  solid: "bg-primary text-primary-foreground",
  glass: "bg-white/15 text-white ring-1 ring-white/25",
} as const;

/** A small pill label. `dot` adds a blue status dot at the start. */
export function Badge({
  tone = "soft",
  dot = false,
  className,
  children,
}: {
  tone?: keyof typeof TONES;
  dot?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-3 py-1 text-[0.8125rem] leading-5 font-medium",
        TONES[tone],
        className,
      )}
    >
      {dot ? (
        <span aria-hidden="true" className="relative flex size-2">
          <span className="bg-primary/40 absolute inset-0 rounded-full motion-safe:animate-ping" />
          <span className="bg-primary relative size-2 rounded-full" />
        </span>
      ) : null}
      {children}
    </span>
  );
}
