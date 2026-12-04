"use client";

import { Accordion } from "@base-ui/react/accordion";
import { Plus } from "lucide-react";

export type FaqItem = { id: string; question: string; answer: string };

export function Faq({ items }: { items: readonly FaqItem[] }) {
  return (
    <Accordion.Root className="border-t">
      {items.map((item) => (
        <Accordion.Item key={item.id} value={item.id} className="border-b">
          <Accordion.Header>
            <Accordion.Trigger className="group flex min-h-14 w-full items-center justify-between gap-4 py-3 text-start text-lg font-medium">
              {item.question}
              <Plus
                aria-hidden="true"
                className="text-primary size-5 shrink-0 transition-transform group-data-panel-open:rotate-45 motion-reduce:transition-none"
              />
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
