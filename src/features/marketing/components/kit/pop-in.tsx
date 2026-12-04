"use client";

import * as m from "motion/react-m";
import type { ReactNode } from "react";

import { EASE, SPRING, STAGGER } from "../../lib/motion";

/**
 * Signature entrances for the hero: the device rises with the spring, chips pop
 * in after it. Transform only, so the content is readable before scripts run.
 */
export function PopIn({
  children,
  order = 0,
  variant = "chip",
  className,
}: {
  children: ReactNode;
  order?: number;
  variant?: "device" | "chip";
  className?: string;
}) {
  const device = variant === "device";
  return (
    <m.div
      className={className}
      initial={device ? { y: 48 } : { scale: 0.85, y: 8 }}
      animate={{ scale: 1, y: 0 }}
      transition={
        device
          ? { ...SPRING, delay: 0.1 }
          : { duration: 0.45, ease: EASE, delay: 0.55 + order * STAGGER * 2 }
      }
    >
      {children}
    </m.div>
  );
}
