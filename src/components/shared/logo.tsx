import Image from "next/image";

import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

import logo from "../../../public/logo.png";

/**
 * The logo from public/logo.png. Its height follows the font size, so size it
 * with text classes. `tone="white"` turns it white for blue backgrounds.
 */
export function Logo({
  className,
  tone = "default",
}: {
  className?: string;
  tone?: "default" | "white";
}) {
  return (
    <span className={cn("inline-flex text-2xl leading-none", className)}>
      <Image
        src={logo}
        alt={siteConfig.name}
        className={cn(
          "h-[1.3em] w-auto",
          tone === "white" && "brightness-0 invert",
        )}
        priority
      />
    </span>
  );
}
