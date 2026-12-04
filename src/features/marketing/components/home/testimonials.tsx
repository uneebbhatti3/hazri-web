import { Quote } from "lucide-react";
import { useTranslations } from "next-intl";

import { testimonials } from "@/content/testimonials";
import { cn } from "@/lib/utils";

import { Container } from "../kit/container";
import { SectionHeading } from "../kit/section-heading";
import { twoTone } from "../kit/two-tone";

/** Rendered only when src/content/testimonials.ts has entries. */
export function Testimonials() {
  const t = useTranslations("Home.testimonials");
  if (testimonials.length === 0) return null;

  return (
    <section aria-labelledby="quotes-title" className="py-20 sm:py-28">
      <Container className="flex flex-col gap-12">
        <SectionHeading
          id="quotes-title"
          align="center"
          eyebrow={t("eyebrow")}
          title={t.rich("title", twoTone)}
        />
        <ul className="grid items-center gap-5 md:grid-cols-3">
          {testimonials.slice(0, 3).map((item, index) => (
            <li
              key={item.name}
              className={cn(
                "card-surface flex flex-col gap-4 p-6",
                index === 1 && "md:scale-105 md:p-8",
              )}
            >
              <Quote
                aria-hidden="true"
                className="text-primary size-8 fill-current"
              />
              <blockquote className="text-pretty">{item.quote}</blockquote>
              <p className="text-sm">
                <span className="block font-semibold">{item.name}</span>
                <span className="text-muted-foreground">
                  {item.role}, {item.school}, {item.city}
                </span>
              </p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
