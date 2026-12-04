import { useTranslations } from "next-intl";

import { siteConfig } from "@/config/site";

import { BilingualRegister } from "../bilingual-register";
import { ClosingInvite } from "../closing-invite";
import { Faq } from "../faq";
import { LedgerTable } from "../ledger-table";
import { ArrowLink, ButtonLink } from "../links";
import { LiveRegister } from "../live-register";
import { PageContainer } from "../page-container";
import { Roadmap } from "../roadmap";
import { Section } from "../section";
import { StatusChip } from "../status-chip";
import { TickList } from "../tick-list";

const DAY = ["bell", "lessons", "office", "evening"] as const;
const STEPS = ["talk", "setup", "use"] as const;
export const FAQ_IDS = [
  "live",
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
            <h1 className="display-heading">{t("title")}</h1>
            <p className="text-lead text-muted-foreground max-w-xl">
              {t("lead", { name })}
            </p>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/pilot">{t("join")}</ButtonLink>
              <ButtonLink href="/#day" variant="outline">
                {t("seeDay")}
              </ButtonLink>
            </div>
            <p className="decoration-marigold font-medium underline decoration-4 underline-offset-8">
              {t("statusLine")}
            </p>
          </div>
          <LiveRegister />
        </PageContainer>
      </Section>

      <Section surface="sheet" id="day" aria-labelledby="day-title">
        <PageContainer>
          <h2 id="day-title" className="title-heading max-w-2xl">
            {t("day.title")}
          </h2>
          <ol className="mt-10">
            {DAY.map((step) => (
              <li
                key={step}
                className="reveal grid gap-3 border-t py-7 md:grid-cols-[10rem_1fr_auto] md:gap-8"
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
                <StatusChip
                  phase="building"
                  className="self-start justify-self-start"
                />
              </li>
            ))}
          </ol>
        </PageContainer>
      </Section>

      <Section>
        <PageContainer className="reveal grid gap-10 md:grid-cols-[3fr_2fr] md:items-end">
          <h2 className="display-heading">{t("present.title")}</h2>
          <div className="border-marigold flex flex-col items-start gap-4 border-s-4 ps-6">
            <p className="text-lead">{t("present.body")}</p>
            <ArrowLink href="/features/attendance">
              {t("present.link")}
            </ArrowLink>
          </div>
        </PageContainer>
      </Section>

      <Section surface="ruled">
        <PageContainer className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <div className="bg-background reveal flex flex-col items-start gap-4 py-2 lg:order-2">
            <h2 className="title-heading">{t("ledger.title")}</h2>
            <p>{t("ledger.body")}</p>
            <ArrowLink href="/features/fees">{t("ledger.link")}</ArrowLink>
          </div>
          <div className="min-w-0 lg:order-1">
            <LedgerTable />
          </div>
        </PageContainer>
      </Section>

      <Section aria-labelledby="views-title">
        <PageContainer className="flex flex-col gap-6">
          <h2 id="views-title" className="title-heading">
            {t("views.title")}
          </h2>
          <article className="bg-primary text-primary-foreground reveal grid gap-6 rounded-lg p-7 sm:p-12 md:grid-cols-2">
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
          <div className="grid gap-6 md:grid-cols-[2fr_3fr]">
            <article className="bg-background reveal flex flex-col items-start justify-between gap-6 rounded-lg border p-7">
              <h3 className="title-heading">{t("views.teacher.title")}</h3>
              <p>{t("views.teacher.body")}</p>
              <ArrowLink href="/for/teachers">
                {t("views.teacher.link")}
              </ArrowLink>
            </article>
            <article className="bg-background reveal flex flex-col items-start gap-6 rounded-lg border p-7">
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
          </div>
        </PageContainer>
      </Section>

      <Section surface="sheet">
        <PageContainer className="flex flex-col gap-8">
          <div className="reveal max-w-2xl">
            <h2 className="title-heading">{t("urdu.title")}</h2>
            <p className="mt-4">{t("urdu.body", { name })}</p>
          </div>
          <BilingualRegister />
        </PageContainer>
      </Section>

      <Section>
        <PageContainer className="flex flex-col gap-10">
          <div className="reveal ms-auto max-w-2xl">
            <h2 className="title-heading">{t("pilot.title")}</h2>
            <p className="mt-4">{t("pilot.body")}</p>
          </div>
          {/* TODO(owner): confirm the real pilot steps and terms. */}
          <ol className="grid gap-8 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li
                key={step}
                className="reveal border-foreground border-t-2 pt-4 md:[&:nth-child(2)]:mt-10 md:[&:nth-child(3)]:mt-20"
              >
                <p className="text-muted-foreground text-sm">
                  {t("pilot.step", { number: index + 1 })}
                </p>
                <h3 className="mt-1 text-xl font-semibold">
                  {t(`pilot.${step}.title`)}
                </h3>
                <p className="mt-2">{t(`pilot.${step}.body`)}</p>
              </li>
            ))}
          </ol>
          <p className="text-muted-foreground">{t("pilot.pending")}</p>
        </PageContainer>
      </Section>

      <Section surface="sheet" className="py-12 sm:py-16">
        <PageContainer>
          <h2 className="mb-6 text-2xl font-semibold">{t("roadmapTitle")}</h2>
          <Roadmap />
        </PageContainer>
      </Section>

      <Section>
        <PageContainer width="reading">
          <h2 className="title-heading mb-8">{t("faq.title")}</h2>
          <Faq items={faq} />
        </PageContainer>
      </Section>

      <ClosingInvite />
    </>
  );
}
