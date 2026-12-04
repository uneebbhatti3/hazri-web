import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * The marketing card: white with a soft blue shadow, or solid blue when
 * `highlighted` (one per group). Children can read the tone through the
 * `group/card` and `data-tone` attributes.
 */
export function Card({
  highlighted = false,
  className,
  children,
}: {
  highlighted?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      data-tone={highlighted ? "blue" : "white"}
      className={cn(
        "group/card relative flex flex-col overflow-hidden rounded-xl",
        highlighted
          ? "bg-primary text-primary-foreground shadow-float bg-[radial-gradient(120%_80%_at_80%_0%,rgb(255_255_255/0.18),transparent_60%)]"
          : "card-surface",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Body text inside a card; turns light on a blue card. */
export function CardText({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <p
      className={cn(
        "text-muted-foreground group-data-[tone=blue]/card:text-white/85",
        className,
      )}
    >
      {children}
    </p>
  );
}

/** The white inner panel that holds a card's product visual. */
export function CardPanel({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "bg-background text-foreground relative overflow-hidden rounded-lg border group-data-[tone=blue]/card:border-white/40",
        className,
      )}
    >
      {children}
    </div>
  );
}
