"use client";

import * as m from "motion/react-m";
import type { ReactNode } from "react";

/** Raises a panel slightly under the pointer. */
export function Lift({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <m.div
      className={className}
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 320, damping: 24 }}
    >
      {children}
    </m.div>
  );
}
