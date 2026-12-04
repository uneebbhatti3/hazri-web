"use client";

import * as m from "motion/react-m";
import type { ReactNode } from "react";

/**
 * A short glide into place when a page opens. It moves without fading, so the
 * text is readable before the script has loaded.
 */
export function Entrance({
  children,
  order = 0,
  className,
}: {
  children: ReactNode;
  /** Position in the sequence. */
  order?: number;
  className?: string;
}) {
  return (
    <m.div
      className={className}
      initial={{ y: 28 }}
      animate={{ y: 0 }}
      transition={{
        duration: 0.7,
        delay: order * 0.08,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </m.div>
  );
}
