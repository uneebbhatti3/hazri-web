import type { ReactNode } from "react";

import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

import { Container } from "../kit/container";

export type FeatureRow = {
  title: string;
  body: string;
  visual: ReactNode;
};

/**
 * Numbered text and visual blocks that swap sides each row. The visual sits
 * on a soft sky panel; callers add floating chips inside it.
 */
export function FeatureRows({
  rows,
  className,
}: {
  rows: readonly FeatureRow[];
  className?: string;
}) {
  return (
    <section className={cn("py-20 sm:py-28", className)}>
      <Container className="flex flex-col gap-20 sm:gap-28">
        {rows.map((row, index) => (
          <Reveal
            key={row.title}
            className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16 [&>*]:min-w-0"
          >
            <div
              className={cn(
                "flex flex-col items-start gap-4",
                index % 2 === 1 && "lg:order-2",
              )}
            >
              <span
                aria-hidden="true"
                className="bg-primary text-primary-foreground shadow-glow flex size-10 items-center justify-center rounded-full text-sm font-semibold tabular-nums"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <h2 className="title-heading text-balance">{row.title}</h2>
              <p className="text-muted-foreground max-w-lg text-lg text-pretty">
                {row.body}
              </p>
            </div>
            <div className="sky-soft relative flex min-h-80 items-center justify-center rounded-xl border px-6 py-14 sm:px-12">
              {row.visual}
            </div>
          </Reveal>
        ))}
      </Container>
    </section>
  );
}
