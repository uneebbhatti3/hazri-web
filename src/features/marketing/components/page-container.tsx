import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

const WIDTHS = {
  reading: "max-w-3xl",
  page: "max-w-6xl",
  wide: "max-w-7xl",
} as const;

export function PageContainer({
  width = "page",
  className,
  ...props
}: ComponentProps<"div"> & { width?: keyof typeof WIDTHS }) {
  return (
    <div
      className={cn("mx-auto w-full px-5 sm:px-8", WIDTHS[width], className)}
      {...props}
    />
  );
}
