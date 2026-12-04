"use client";

import { Accordion } from "@base-ui/react/accordion";
import { Plus } from "lucide-react";

export type FaqItem = { id: string; question: string; answer: string };

/** One open at a time, each question a white rounded card (Relink). */
export function Faq({ items }: { items: readonly FaqItem[] }) {
  return (
    <Accordion.Root className="flex flex-col gap-3">
      {items.map((item) => (
        <Accordion.Item
          key={item.id}
          value={item.id}
          className="card-surface data-open:ring-primary/30 px-5 transition-shadow data-open:ring-2"
        >
          <Accordion.Header>
            <Accordion.Trigger className="group flex min-h-16 w-full items-center justify-between gap-4 py-4 text-start text-base font-semibold sm:text-lg">
              {item.question}
              <span
                aria-hidden="true"
                className="bg-primary-soft text-primary group-data-panel-open:bg-primary group-data-panel-open:text-primary-foreground flex size-8 shrink-0 items-center justify-center rounded-full transition-colors"
              >
                <Plus className="size-4 transition-transform group-data-panel-open:rotate-45 motion-reduce:transition-none" />
              </span>
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Panel className="text-muted-foreground h-(--accordion-panel-height) overflow-hidden transition-[height] duration-200 data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none">
            <p className="max-w-2xl pb-5">{item.answer}</p>
          </Accordion.Panel>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
