import { ArrowRight, type LucideIcon } from "lucide-react";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/**
 * Magic UI Bento Grid, restyled to the Hazri tokens. Rows size to their
 * content because the cards hold working product screens.
 */
function BentoGrid({
  children,
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) {
  return (
    <div
      className={cn(
        "grid w-full grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

type BentoCardProps = Omit<ComponentPropsWithoutRef<"div">, "children"> & {
  name: string;
  description: string;
  href: string;
  cta: string;
  Icon: LucideIcon;
  /** The product visual shown under the text. */
  background: ReactNode;
  /** Solid blue card; one per grid. */
  highlighted?: boolean;
  backgroundClassName?: string;
};

function BentoCard({
  name,
  description,
  href,
  cta,
  Icon,
  background,
  highlighted = false,
  className,
  backgroundClassName,
  ...props
}: BentoCardProps) {
  return (
    <div
      data-tone={highlighted ? "blue" : "white"}
      className={cn(
        "group/card relative flex flex-col overflow-hidden rounded-xl transition-transform duration-300 hover:-translate-y-1 motion-reduce:hover:translate-y-0",
        highlighted
          ? "bg-primary text-primary-foreground shadow-float bg-[radial-gradient(120%_80%_at_80%_0%,rgb(255_255_255/0.18),transparent_60%)]"
          : "card-surface",
        className,
      )}
      {...props}
    >
      <div className="flex flex-col gap-2 p-6 pb-5">
        <span
          aria-hidden="true"
          className={cn(
            "mb-2 flex size-11 origin-[0%_50%] items-center justify-center rounded-xl transition-transform duration-300 group-hover/card:scale-90 rtl:origin-[100%_50%]",
            highlighted
              ? "bg-white/15 ring-1 ring-white/30"
              : "bg-primary-soft text-primary",
          )}
        >
          <Icon className="size-5" />
        </span>
        <h3 className="text-xl font-semibold tracking-tight">{name}</h3>
        <p
          className={cn(
            "max-w-md",
            highlighted ? "text-white/85" : "text-muted-foreground",
          )}
        >
          {description}
        </p>
        <Link
          href={href}
          className={cn(
            "group/button mt-1 inline-flex min-h-11 w-fit items-center gap-1.5 text-sm font-semibold",
            highlighted ? "text-white" : "text-primary",
          )}
        >
          {cta}
          <ArrowRight
            aria-hidden="true"
            className="size-4 transition-transform group-hover/button:translate-x-0.5 rtl:rotate-180 rtl:group-hover/button:-translate-x-0.5"
          />
        </Link>
      </div>
      <div className={cn("relative mt-auto px-6 pb-6", backgroundClassName)}>
        {background}
      </div>
    </div>
  );
}

export { BentoCard, BentoGrid };
