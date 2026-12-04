import { cn } from "@/lib/utils";

import type { ProductPhase } from "../types";

import { StatusChip } from "./status-chip";

export type Entry = { title: string; body: string; phase?: ProductPhase };

const LAYOUTS = {
  // Title in a margin column, text beside it, like a ruled record.
  rows: "border-t",
  // Two uneven columns of short notes.
  columns: "grid gap-x-12 md:grid-cols-2",
} as const;

export function Entries({
  items,
  layout = "rows",
}: {
  items: readonly Entry[];
  layout?: keyof typeof LAYOUTS;
}) {
  return (
    <dl className={LAYOUTS[layout]}>
      {items.map((item) => (
        <div
          key={item.title}
          className={cn(
            "reveal py-6",
            layout === "rows"
              ? "grid gap-2 border-b md:grid-cols-[1fr_2fr] md:gap-8"
              : "border-foreground border-t-2",
          )}
        >
          <dt className="flex flex-col items-start gap-2 text-xl font-semibold">
            {item.title}
            {item.phase ? <StatusChip phase={item.phase} /> : null}
          </dt>
          <dd className={cn("max-w-2xl", layout === "columns" && "mt-2")}>
            {item.body}
          </dd>
        </div>
      ))}
    </dl>
  );
}
