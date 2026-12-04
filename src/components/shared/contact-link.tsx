import type { ComponentProps } from "react";

import { buttonVariants } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

/** The main call to action: an email to the team. */
export function ContactLink({
  className,
  ...props
}: Omit<ComponentProps<"a">, "href">) {
  return (
    <a
      href={`mailto:${siteConfig.contact.hello}`}
      className={cn(buttonVariants({ size: "touch" }), className)}
      {...props}
    />
  );
}
