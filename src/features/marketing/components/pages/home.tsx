import { Entrance } from "@/components/motion/entrance";
import { Lift } from "@/components/motion/lift";
import { Reveal } from "@/components/motion/reveal";
import { useTranslations } from "next-intl";

import { ContactLink } from "@/components/shared/contact-link";
import { JsonLd } from "@/components/shared/json-ld";
import { siteConfig } from "@/config/site";

import { BilingualRegister } from "../bilingual-register";
import { ClosingInvite } from "../closing-invite";
import { Faq } from "../faq";
import { LedgerTable } from "../ledger-table";
import { ArrowLink, ButtonLink } from "../links";
import { LiveRegister } from "../live-register";
import { PageContainer } from "../page-container";
import { Section } from "../section";
import { TickList } from "../tick-list";

const DAY = ["bell", "lessons", "office", "evening"] as const;
export const FAQ_IDS = [
  "separate",
  "urdu",
  "parents",
  "cost",
  "payments",
] as const;

export function HomePage() {
  const t = useTranslations("Home");
  const name = siteConfig.name;
  const faq = FAQ_IDS.map((id) => ({
    id,
    question: t(`faq.${id}.q`, { name }),
    answer: t(`faq.${id}.a`, { name }),
  }));

  return (
    <>
      <Section className="py-12 sm:py-16">
        <PageContainer
          width="wide"
          className="grid items-start gap-12 lg:grid-cols-[1fr_1.1fr]"
        >
          <div className="flex flex-col items-start gap-6 lg:sticky lg:top-28">
            <Entrance>
              <h1 className="display-heading">{t("title")}</h1>
            </Entrance>
            <Entrance order={1}>
              <p className="text-lead text-muted-foreground max-w-xl">
                {t("lead", { name })}
              </p>
            </Entrance>
            <Entrance order={2}>
              <div className="flex flex-wrap gap-3">
                <ContactLink>{t("contact")}</ContactLink>
                <ButtonLink href="/#day" variant="outline">
                  {t("seeDay")}
                </ButtonLink>
              </div>
            </Entrance>
          </div>
          <Entrance order={2} className="min-w-0">
            <LiveRegister />
          </Entrance>
        </PageContainer>
      </Section>

      <Section surface="sheet" id="day" aria-labelledby="day-title">
        <PageContainer>
          <h2 id="day-title" className="title-heading max-w-2xl">
            {t("day.title")}
          </h2>
          <Reveal as="ol" group className="mt-10">
            {DAY.map((step) => (
              <li
                key={step}
                className="grid gap-3 border-t py-7 md:grid-cols-[10rem_1fr] md:gap-8"
              >
                <p className="text-muted-foreground font-medium">
                  {t(`day.${step}.when`)}
                </p>
                <div>
                  <h3 className="text-xl font-semibold">
                    {t(`day.${step}.title`)}
                  </h3>
                  <p className="text-muted-foreground mt-1 max-w-xl">
                    {t(`day.${step}.body`)}
                  </p>
                </div>
              </li>
            ))}
          </Reveal>
        </PageContainer>
      </Section>

      <Section>
        <PageContainer>
          <Reveal
            group
            className="grid gap-10 md:grid-cols-[3fr_2fr] md:items-end"
          >
            <h2 className="display-heading">{t("present.title")}</h2>
            <div className="border-highlight flex flex-col items-start gap-4 border-s-4 ps-6">
              <p className="text-lead">{t("present.body")}</p>
              <ArrowLink href="/features/attendance">
                {t("present.link")}
              </ArrowLink>
            </div>
          </Reveal>
        </PageContainer>
      </Section>

      <Section surface="ruled">
        <PageContainer className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <Reveal className="bg-background flex flex-col items-start gap-4 py-2 lg:order-2">
            <h2 className="title-heading">{t("ledger.title")}</h2>
            <p>{t("ledger.body")}</p>
            <ArrowLink href="/features/fees">{t("ledger.link")}</ArrowLink>
          </Reveal>
          <Reveal effect="zoom" className="min-w-0 lg:order-1">
            <LedgerTable />
          </Reveal>
        </PageContainer>
      </Section>

      <Section aria-labelledby="views-title">
        <PageContainer className="flex flex-col gap-6">
          <h2 id="views-title" className="title-heading">
            {t("views.title")}
          </h2>
          <Reveal effect="zoom">
            <article className="bg-primary text-primary-foreground grid gap-6 rounded-lg p-7 sm:p-12 md:grid-cols-2">
              <h3 className="title-heading">{t("views.principal.title")}</h3>
              <div className="flex flex-col items-start gap-4">
                <p className="text-lead">{t("views.principal.body")}</p>
                <ArrowLink
                  href="/for/principals"
                  className="text-primary-foreground focus-visible:outline-paper"
                >
                  {t("views.principal.link")}
                </ArrowLink>
              </div>
            </article>
          </Reveal>
          <Reveal group className="grid gap-6 md:grid-cols-[2fr_3fr]">
            <Lift className="grid">
              <article className="bg-background flex flex-col items-start justify-between gap-6 rounded-lg border p-7">
                <h3 className="title-heading">{t("views.teacher.title")}</h3>
                <p>{t("views.teacher.body")}</p>
                <ArrowLink href="/for/teachers">
                  {t("views.teacher.link")}
                </ArrowLink>
              </article>
            </Lift>
            <Lift className="grid">
              <article className="bg-background flex flex-col items-start gap-6 rounded-lg border p-7">
                <h3 className="title-heading">{t("views.parent.title")}</h3>
                <TickList
                  className="ruled w-full gap-0 [&>li]:min-h-12 [&>li]:items-center"
                  items={[
                    t("views.parent.one"),
                    t("views.parent.two"),
                    t("views.parent.three"),
                  ]}
                />
                <ArrowLink href="/for/parents">
                  {t("views.parent.link")}
                </ArrowLink>
              </article>
            </Lift>
          </Reveal>
        </PageContainer>
      </Section>

      <Section surface="sheet">
        <PageContainer className="flex flex-col gap-8">
          <Reveal className="max-w-2xl">
            <h2 className="title-heading">{t("urdu.title")}</h2>
            <p className="mt-4">{t("urdu.body", { name })}</p>
          </Reveal>
          <Reveal effect="zoom">
            <BilingualRegister />
          </Reveal>
        </PageContainer>
      </Section>
      <Section>
        <PageContainer width="reading">
          <h2 className="title-heading mb-8">{t("faq.title")}</h2>
          <Faq items={faq} />
        </PageContainer>
      </Section>

      <ClosingInvite />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: { "@type": "Answer", text: item.answer },
          })),
        }}
      />
    </>
  );
}
