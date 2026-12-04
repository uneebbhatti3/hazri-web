"use client";

import { inView, stagger } from "motion/react";
import { animate } from "motion/mini";
import { useEffect, useRef, type ComponentPropsWithoutRef } from "react";

const EFFECTS = {
  rise: {
    from: { opacity: "0", transform: "translateY(28px)" },
    to: { opacity: 1, transform: "translateY(0px)" },
  },
  zoom: {
    from: { opacity: "0", transform: "scale(0.94)" },
    to: { opacity: 1, transform: "scale(1)" },
  },
  // For the bars marked with data-grow inside the element.
  grow: {
    from: { opacity: "1", transform: "scaleX(0)" },
    to: { opacity: 1, transform: "scaleX(1)" },
  },
} as const;

type Props = ComponentPropsWithoutRef<"div"> & {
  as?: "div" | "ol" | "dl";
  effect?: keyof typeof EFFECTS;
  /** Animate the children one after another instead of the whole element. */
  group?: boolean;
};

/**
 * Animates content as it scrolls into view. The server HTML is fully visible:
 * only elements still below the screen are hidden, after the page has loaded.
 */
export function Reveal({
  as = "div",
  effect = "rise",
  group = false,
  ...props
}: Props) {
  const ref = useRef<HTMLElement | null>(null);
  // All three tags accept the same props used here.
  const Tag = as as "div";

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (root.getBoundingClientRect().top < window.innerHeight) return;

    const targets: Element[] =
      effect === "grow"
        ? Array.from(root.querySelectorAll("[data-grow]"))
        : group
          ? Array.from(root.children)
          : [root];
    const { from, to } = EFFECTS[effect];
    const styled = targets.filter(
      (el): el is HTMLElement | SVGElement =>
        el instanceof HTMLElement || el instanceof SVGElement,
    );
    const clear = () => {
      for (const el of styled) {
        el.style.opacity = "";
        el.style.transform = "";
      }
    };
    for (const el of styled) Object.assign(el.style, from);

    let controls: ReturnType<typeof animate> | undefined;
    const stop = inView(
      root,
      () => {
        controls = animate(styled, to, {
          duration: effect === "grow" ? 0.9 : 0.65,
          delay: stagger(0.11),
          ease: [0.22, 1, 0.36, 1],
        });
        void controls.then(clear);
      },
      { margin: "0px 0px -48px 0px" },
    );

    return () => {
      stop();
      // cancel, not stop: stop writes styles back and throws when Next.js has
      // already hidden the page being left.
      controls?.cancel();
      clear();
    };
  }, [effect, group]);

  return (
    <Tag
      ref={(node: HTMLElement | null) => {
        ref.current = node;
      }}
      {...props}
    />
  );
}
