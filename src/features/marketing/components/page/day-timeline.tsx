import { Reveal } from "@/components/motion/reveal";
import type { ReactNode } from "react";

import { Container } from "../kit/container";
import { SectionHeading } from "../kit/section-heading";

export type DayEntry = { time: string; title: string; body: string };

/** "A day with Hazri": times down a dashed line, each with a short card. */
export function DayTimeline({
  eyebrow,
  title,
  entries,
}: {
  eyebrow: string;
  title: ReactNode;
  entries: readonly DayEntry[];
}) {
  return (
    <section aria-labelledby="day-title" className="py-20 sm:py-28">
      <Container className="flex flex-col gap-12">
        <SectionHeading
          id="day-title"
          align="center"
          eyebrow={eyebrow}
          title={title}
        />
        <Reveal group>
          <ol className="before:border-primary/25 relative mx-auto flex max-w-3xl flex-col gap-5 before:absolute before:inset-y-6 before:start-[3.25rem] before:border-s-2 before:border-dashed sm:before:start-[4.25rem]">
            {entries.map((entry, index) => (
              <li
                key={entry.time}
                className="relative flex items-start gap-4 sm:gap-6"
              >
                <span
                  className={
                    index === 0
                      ? "bg-primary text-primary-foreground shadow-glow z-10 mt-4 w-[6.5rem] shrink-0 rounded-full py-1.5 text-center text-sm font-semibold sm:w-[8.5rem]"
                      : "bg-background text-primary z-10 mt-4 w-[6.5rem] shrink-0 rounded-full border py-1.5 text-center text-sm font-semibold sm:w-[8.5rem]"
                  }
                >
                  <bdi>{entry.time}</bdi>
                </span>
                <div className="card-surface flex flex-1 flex-col gap-1 p-5">
                  <h3 className="font-semibold">{entry.title}</h3>
                  <p className="text-muted-foreground">{entry.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>
      </Container>
    </section>
  );
}
