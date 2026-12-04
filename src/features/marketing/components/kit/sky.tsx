import type { ReactNode } from "react";

import { GridPattern } from "@/components/ui/grid-pattern";
import { cn } from "@/lib/utils";

/**
 * The sky background: gradient and clouds, with an optional faint grid that
 * fades out. Content sits above it.
 */
export function Sky({
  children,
  grid = false,
  soft = false,
  className,
}: {
  children: ReactNode;
  grid?: boolean;
  soft?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn("relative isolate", soft ? "sky-soft" : "sky", className)}
    >
      {grid ? (
        <GridPattern
          width={56}
          height={56}
          aria-hidden="true"
          className="fade-edges -z-10 fill-transparent stroke-[#1a5cf0]/[0.06]"
        />
      ) : null}
      {children}
    </div>
  );
}
