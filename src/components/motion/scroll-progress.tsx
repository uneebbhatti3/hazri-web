"use client";

import { useScroll } from "motion/react";
import * as m from "motion/react-m";

/** A thin line under the header showing how far down the page you are. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();

  return (
    <m.div
      aria-hidden="true"
      className="bg-highlight absolute inset-x-0 -bottom-px h-0.5 origin-left rtl:origin-right"
      style={{ scaleX: scrollYProgress }}
    />
  );
}
