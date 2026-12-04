import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

import { Tick } from "./tick";

/**
 * Text wordmark with the tick standing in for the dot of a final "i". The brand
 * is not final: replacing this one component changes the logo everywhere.
 */
export function Logo({
  className,
  animate = false,
}: {
  className?: string;
  animate?: boolean;
}) {
  const { name } = siteConfig;
  const endsInI = name.endsWith("i");

  return (
    <span
      lang="en"
      dir="ltr"
      className={cn(
        "inline-block font-[family-name:var(--font-geist-sans)] text-2xl leading-none font-semibold tracking-tight",
        className,
      )}
    >
      <span className="sr-only">{name}</span>
      <span aria-hidden="true" className="inline-flex items-baseline">
        {endsInI ? name.slice(0, -1) : name}
        <span className="relative inline-block">
          {endsInI ? "ı" : null}
          <Tick
            animate={animate}
            className="text-highlight absolute start-0 -top-[0.2em] size-[0.55em]"
          />
        </span>
      </span>
    </span>
  );
}
