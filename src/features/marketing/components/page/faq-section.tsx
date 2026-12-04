import { Mail, MapPin } from "lucide-react";
import { useTranslations } from "next-intl";

import { JsonLd } from "@/components/shared/json-ld";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

import { Faq, type FaqItem } from "../faq";
import { Container } from "../kit/container";
import { IconTile } from "../kit/icon-tile";
import { ButtonLink } from "../links";

/** Two columns: title and contact rows, then the accordion (Relink FAQ). */
export function FaqSection({
  title,
  lead,
  items,
  className,
}: {
  title: string;
  lead: string;
  items: readonly FaqItem[];
  className?: string;
}) {
  const t = useTranslations("Home.faq");
  const email = siteConfig.contact.hello;

  return (
    <section
      aria-labelledby="faq-title"
      className={cn("bg-muted py-20 sm:py-28", className)}
    >
      <Container className="grid gap-12 lg:grid-cols-[1fr_1.6fr]">
        <div className="flex flex-col items-start gap-5 lg:sticky lg:top-28 lg:self-start">
          <h2 id="faq-title" className="title-heading">
            {title}
          </h2>
          <p className="text-muted-foreground text-lg">{lead}</p>
          <ButtonLink href="/contact" arrow>
            {t("contact")}
          </ButtonLink>
          <dl className="mt-4 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <IconTile icon={Mail} tone="white" />
              <div>
                <dt className="text-muted-foreground text-sm">
                  {t("emailLabel")}
                </dt>
                <dd>
                  <a
                    href={`mailto:${email}`}
                    className="font-medium hover:underline"
                  >
                    <bdi dir="ltr">{email}</bdi>
                  </a>
                </dd>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <IconTile icon={MapPin} tone="white" />
              <div>
                <dt className="text-muted-foreground text-sm">
                  {t("cityLabel")}
                </dt>
                <dd className="font-medium">{t("city")}</dd>
              </div>
            </div>
          </dl>
        </div>
        <Faq items={items} />
      </Container>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: items.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: { "@type": "Answer", text: item.answer },
          })),
        }}
      />
    </section>
  );
}
