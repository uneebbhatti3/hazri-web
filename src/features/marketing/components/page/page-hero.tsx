import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { Badge } from "../kit/badge";
import { Sky } from "../kit/sky";
import { ButtonLink } from "../links";

/**
 * The shorter sky hero used by every page other than home. `split` puts the
 * visual beside the text on wide screens; `center` puts it underneath.
 */
export function PageHero({
  eyebrow,
  title,
  lead,
  demo,
  secondary,
  visual,
  layout = "split",
  className,
}: {
  eyebrow: ReactNode;
  title: ReactNode;
  lead: ReactNode;
  demo?: string;
  secondary?: { href: string; label: string };
  visual?: ReactNode;
  layout?: "split" | "center";
  className?: string;
}) {
  const centred = layout === "center";
  return (
    <Sky
      grid
      className={cn("overflow-hidden pt-36 pb-20 sm:pt-40 sm:pb-24", className)}
    >
      <div
        className={cn(
          "mx-auto grid max-w-6xl gap-14 px-5 sm:px-8",
          !centred && visual && "items-center lg:grid-cols-[1fr_1.05fr]",
        )}
      >
        <div
          className={cn(
            "flex flex-col gap-6",
            centred ? "items-center text-center" : "items-start",
          )}
        >
          <Badge tone="white" dot>
            {eyebrow}
          </Badge>
          <h1
            className={cn(
              "display-heading",
              centred ? "max-w-4xl" : "lg:text-[3.5rem]",
            )}
          >
            {title}
          </h1>
          <p className="text-muted-foreground max-w-[36rem] text-lg text-pretty">
            {lead}
          </p>
          {demo || secondary ? (
            <div className="flex flex-wrap gap-3">
              {demo ? (
                <ButtonLink href="/contact" arrow>
                  {demo}
                </ButtonLink>
              ) : null}
              {secondary ? (
                <ButtonLink href={secondary.href} variant="outline">
                  {secondary.label}
                </ButtonLink>
              ) : null}
            </div>
          ) : null}
        </div>
        {visual ? <div className="relative min-w-0">{visual}</div> : null}
      </div>
    </Sky>
  );
}
