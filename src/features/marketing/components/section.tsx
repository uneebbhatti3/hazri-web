import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

const SURFACES = {
  paper: "bg-paper",
  sheet: "bg-background border-y",
  ruled: "bg-background ruled border-y",
} as const;

export function Section({
  surface = "paper",
  className,
  ...props
}: ComponentProps<"section"> & { surface?: keyof typeof SURFACES }) {
  return (
    <section
      className={cn("py-16 sm:py-24", SURFACES[surface], className)}
      {...props}
    />
  );
}
