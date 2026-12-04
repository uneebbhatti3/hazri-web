"use client";

import { useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Two previews side by side on wide screens. On small screens one shows at a
 * time and the pill toggle flips between them.
 */
export function LanguageFlip({
  label,
  options,
}: {
  label: string;
  options: readonly {
    value: string;
    label: string;
    lang: string;
    content: ReactNode;
  }[];
}) {
  const [shown, setShown] = useState(options[0]?.value);

  return (
    <div className="flex flex-col items-center gap-8">
      <div
        role="radiogroup"
        aria-label={label}
        className="bg-background flex gap-1 rounded-full border p-1 shadow-sm md:hidden"
      >
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={shown === option.value}
            lang={option.lang}
            onClick={() => setShown(option.value)}
            className={cn(
              "min-h-11 min-w-20 rounded-full px-4 text-sm font-semibold transition-colors",
              shown === option.value
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
      <div className="flex justify-center gap-10 lg:gap-16">
        {options.map((option, index) => (
          <div
            key={option.value}
            className={cn(
              shown !== option.value && "max-md:hidden",
              index === 0 ? "md:-rotate-2" : "md:translate-y-10 md:rotate-2",
            )}
          >
            {option.content}
          </div>
        ))}
      </div>
    </div>
  );
}
