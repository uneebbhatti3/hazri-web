"use client";

import { Tabs } from "@base-ui/react/tabs";
import {
  BookOpenCheck,
  ClipboardCheck,
  Smartphone,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import * as m from "motion/react-m";
import { useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

import { DURATION, EASE } from "../../lib/motion";

const ICONS: Record<string, LucideIcon> = {
  attendance: ClipboardCheck,
  fees: Wallet,
  exams: BookOpenCheck,
  parents: Smartphone,
};

export type ProductTab = {
  value: string;
  label: string;
  text: string;
  panel: ReactNode;
};

/**
 * Vertical tab list with the active item in solid blue, and a large sky panel
 * for the matching screen (Sasflo). Arrow keys move between tabs.
 */
export function ProductTabs({
  items,
  listLabel,
}: {
  items: readonly ProductTab[];
  listLabel: string;
}) {
  const [value, setValue] = useState(items[0]?.value);

  return (
    <Tabs.Root
      value={value}
      onValueChange={(next) => setValue(String(next))}
      orientation="vertical"
      className="grid gap-5 lg:grid-cols-[20rem_1fr]"
    >
      <Tabs.List aria-label={listLabel} className="flex flex-col gap-3">
        {items.map((item) => {
          const Icon = ICONS[item.value] ?? ClipboardCheck;
          return (
            <Tabs.Tab
              key={item.value}
              value={item.value}
              className={cn(
                "group/tab flex min-h-11 items-start gap-4 rounded-xl border p-5 text-start transition-colors",
                "data-active:bg-primary data-active:text-primary-foreground data-active:shadow-float data-active:border-primary",
                "bg-muted hover:bg-primary-soft",
              )}
            >
              <span
                aria-hidden="true"
                className="bg-background text-primary group-data-active/tab:text-primary-foreground flex size-10 shrink-0 items-center justify-center rounded-lg group-data-active/tab:bg-white/15"
              >
                <Icon className="size-5" />
              </span>
              <span className="flex flex-col gap-1">
                <span className="text-lg font-semibold">{item.label}</span>
                <span className="text-muted-foreground text-sm group-data-active/tab:text-white/85">
                  {item.text}
                </span>
              </span>
            </Tabs.Tab>
          );
        })}
      </Tabs.List>
      {items.map((item) => (
        <Tabs.Panel
          key={item.value}
          value={item.value}
          className="sky-soft relative flex min-h-[32rem] items-center justify-center overflow-hidden rounded-2xl border px-6 py-10 sm:px-12 sm:py-20"
        >
          <m.div
            key={item.value === value ? "on" : "off"}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION.slow, ease: EASE }}
            className="flex w-full justify-center"
          >
            {item.panel}
          </m.div>
        </Tabs.Panel>
      ))}
    </Tabs.Root>
  );
}
