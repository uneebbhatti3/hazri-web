import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Device frames for the product screens. The frames are decoration; the screen
 * content inside stays readable by assistive technology.
 */
export function TabletFrame({
  children,
  className,
  screenClassName,
}: {
  children: ReactNode;
  className?: string;
  screenClassName?: string;
}) {
  return (
    <div
      className={cn(
        "shadow-float rounded-[2rem] bg-[#0f1729] p-2 ring-1 ring-black/10 sm:p-3",
        className,
      )}
    >
      <div
        className={cn(
          "bg-background relative overflow-hidden rounded-[1.4rem]",
          screenClassName,
        )}
      >
        {children}
      </div>
    </div>
  );
}

export function PhoneFrame({
  children,
  className,
  screenClassName,
}: {
  children: ReactNode;
  className?: string;
  screenClassName?: string;
}) {
  return (
    <div
      className={cn(
        "shadow-float relative w-[17rem] rounded-[2.6rem] bg-[#0f1729] p-2.5 ring-1 ring-black/10",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-5 z-10 mx-auto size-2.5 rounded-full bg-[#0f1729] ring-2 ring-[#1e293b]"
      />
      <div
        className={cn(
          "bg-muted relative h-[33rem] overflow-hidden rounded-[2.1rem]",
          screenClassName,
        )}
      >
        {children}
      </div>
    </div>
  );
}

/** A browser-style window for screens shown flat, outside a device. */
export function WindowFrame({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("card-surface overflow-hidden", className)}>
      <div
        aria-hidden="true"
        className="bg-muted flex h-9 items-center gap-1.5 border-b px-4"
      >
        <span className="size-2.5 rounded-full bg-[#ff5f57]" />
        <span className="size-2.5 rounded-full bg-[#febc2e]" />
        <span className="size-2.5 rounded-full bg-[#28c840]" />
      </div>
      {children}
    </div>
  );
}
