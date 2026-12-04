"use client";

import { useEffect, useState, type ReactNode } from "react";

/** Marks the header once the page has scrolled, for the blurred pill style. */
export function HeaderShell({ children }: { children: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header
      data-scrolled={scrolled}
      className="group/header sticky top-0 z-20 -mb-24 px-3 pt-3 sm:px-6 sm:pt-4"
    >
      {children}
    </header>
  );
}
