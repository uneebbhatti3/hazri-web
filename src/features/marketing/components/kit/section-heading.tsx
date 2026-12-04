import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { Badge } from "./badge";

/**
 * Eyebrow pill, title and lead for a section. With `action`, the action sits at
 * the end of the title row on wide screens (Relink and Sasflo style).
 */
export function SectionHeading({
  eyebrow,
  title,
  lead,
  action,
  align = "start",
  id,
  className,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  action?: ReactNode;
  align?: "start" | "center";
  id?: string;
  className?: string;
}) {
  const centred = align === "center";
  return (
    <div
      className={cn(
        "flex flex-col gap-6",
        action && !centred && "md:flex-row md:items-end md:justify-between",
        centred && "items-center text-center",
        className,
      )}
    >
      <div
        className={cn(
          "flex max-w-2xl flex-col gap-4",
          centred ? "items-center" : "items-start",
        )}
      >
        {eyebrow ? <Badge>{eyebrow}</Badge> : null}
        <h2 id={id} className="title-heading">
          {title}
        </h2>
        {lead ? (
          <p className="text-muted-foreground text-lg text-pretty">{lead}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
