import type { Transition } from "motion/react";

/** The marketing motion system: one spring, one easing, short durations. */
export const SPRING: Transition = {
  type: "spring",
  stiffness: 260,
  damping: 26,
};

export const EASE = [0.22, 1, 0.36, 1] as const;

export const DURATION = { fast: 0.15, base: 0.3, slow: 0.45 } as const;

/** Section content: a 12 px rise and fade, once, when 20% is visible. */
export const RISE = {
  offset: 12,
  duration: DURATION.slow,
  inViewMargin: "0px 0px -20% 0px",
} as const;

/** Delay between items that enter one after another. */
export const STAGGER = 0.08;
