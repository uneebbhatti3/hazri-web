import { ArrowRight } from "lucide-react";
import type { ComponentProps } from "react";

import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export function ButtonLink({
  variant = "default",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: "default" | "outline" }) {
  return (
    <Link
      className={cn(
        buttonVariants({ variant, size: "touch" }),
        variant === "outline" && "border-input",
        className,
      )}
      {...props}
    />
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
        "text-primary inline-flex min-h-11 items-center gap-2 font-medium underline underline-offset-4",
        className,
      )}
      {...props}
    >
      {children}
      <ArrowRight
        aria-hidden="true"
        className="size-4 shrink-0 rtl:rotate-180"
      />
    </Link>
  );
}
