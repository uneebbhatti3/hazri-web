import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Reveal } from "@/components/motion/reveal";

import { Card, CardText } from "../kit/card";
import { Container } from "../kit/container";
import { IconTile } from "../kit/icon-tile";
import { SectionHeading } from "../kit/section-heading";

export type Capability = { icon: LucideIcon; title: string; body: string };

/** Small capability cards, icon and one line each. The second card is blue. */
export function CapabilityGrid({
  id,
  eyebrow,
  title,
  items,
}: {
  id: string;
  eyebrow?: string;
  title: ReactNode;
  items: readonly Capability[];
}) {
  return (
    <section aria-labelledby={id} className="bg-muted py-20 sm:py-28">
      <Container className="flex flex-col gap-12">
        <SectionHeading
          id={id}
          align="center"
          eyebrow={eyebrow}
          title={title}
        />
        <Reveal group className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => (
            <Card
              key={item.title}
              highlighted={index === 1}
              className="gap-3 p-6"
            >
              <IconTile
                icon={item.icon}
                tone={index === 1 ? "glass" : "soft"}
              />
              <h3 className="mt-2 text-lg font-semibold">{item.title}</h3>
              <CardText>{item.body}</CardText>
            </Card>
          ))}
        </Reveal>
      </Container>
    </section>
  );
}
