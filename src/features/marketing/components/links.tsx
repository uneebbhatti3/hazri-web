import { ArrowRight } from "lucide-react";
import type { ComponentProps } from "react";

import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/** An arrow that slides forward when its button is hovered. Mirrored in RTL. */
export function ButtonArrow() {
  return (
    <ArrowRight
      aria-hidden="true"
      className="size-4 shrink-0 transition-transform duration-200 group-hover/button:translate-x-0.5 rtl:rotate-180 rtl:group-hover/button:-translate-x-0.5"
    />
  );
}

export function ButtonLink({
  variant = "default",
  arrow = false,
  className,
  children,
  ...props
}: ComponentProps<typeof Link> & {
  variant?: "default" | "outline";
  arrow?: boolean;
}) {
  return (
    <Link
      className={cn(buttonVariants({ variant, size: "touch" }), className)}
      {...props}
    >
      {children}
      {arrow ? <ButtonArrow /> : null}
    </Link>
  );
}

export function ArrowLink({
  className,
  children,
  ...props
}: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        "group/button text-primary inline-flex min-h-11 items-center gap-2 font-medium hover:underline hover:underline-offset-4",
        className,
      )}
      {...props}
    >
      {children}
      <ButtonArrow />
    </Link>
  );
}
