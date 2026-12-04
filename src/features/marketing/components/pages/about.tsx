import {
  BookOpenCheck,
  Languages,
  ListChecks,
  ShieldCheck,
  Smartphone,
  Sunrise,
} from "lucide-react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";

import { Reveal } from "@/components/motion/reveal";
import { siteConfig } from "@/config/site";
import type { Locale } from "@/i18n/routing";

import { Container } from "../kit/container";
import { FloatingChip } from "../kit/floating-chip";
import { SectionHeading } from "../kit/section-heading";
import { twoTone } from "../kit/two-tone";
import { LiveRegister } from "../live-register";
import { CapabilityGrid } from "../page/capability-grid";
import { PageHero } from "../page/page-hero";

const PRINCIPLES = [
  ["day", Sunrise],
  ["languages", Languages],
  ["separate", ShieldCheck],
  ["history", BookOpenCheck],
  ["phones", Smartphone],
  ["plain", ListChecks],
] as const;

/** The word, its meaning and how to say it. */
function NameCard() {
  const t = useTranslations("About.name");
  return (
    <div className="card-surface relative mx-auto flex max-w-md flex-col gap-4 p-8 sm:p-10">
      <p
        lang="ur"
        className="text-primary font-urdu text-6xl leading-[1.6] sm:text-7xl"
      >
        حاضری
      </p>
      <p className="text-xl font-semibold">
        <bdi dir="ltr">{t("say")}</bdi>
      </p>
      <p className="text-muted-foreground text-sm">{t("kind")}</p>
      <p className="text-lg">{t("meaning")}</p>
      <FloatingChip
        icon={ListChecks}
        tone="green"
        tilt={3}
        title={t("chip")}
        detail={t("chipDetail")}
        className="absolute -end-4 -bottom-8 sm:-end-10"
      />
    </div>
  );
}

export function AboutPage() {
  const t = useTranslations("About");
  const locale = useLocale() as Locale;
  const values = { name: siteConfig.name };

  return (
    <>
      <PageHero
        eyebrow={t("eyebrow")}
        title={t.rich("title", { ...twoTone, ...values })}
        lead={t("lead", values)}
        demo={t("demo")}
        visual={<NameCard />}
      />
      <section aria-labelledby="story-title" className="py-20 sm:py-28">
        <Container className="grid items-center gap-14 lg:grid-cols-2">
          <div className="flex flex-col items-start gap-5">
            <SectionHeading
              id="story-title"
              eyebrow={t("story.eyebrow")}
              title={t.rich("story.title", twoTone)}
            />
            {(["p1", "p2", "p3"] as const).map((key) => (
              <p
                key={key}
                className="text-muted-foreground text-lg text-pretty"
              >
                {t(`story.${key}`, values)}
              </p>
            ))}
          </div>
          <Reveal className="sky-soft rounded-xl border px-6 py-12 sm:px-10">
            <LiveRegister rows={4} className="shadow-float rounded-xl" />
          </Reveal>
        </Container>
      </section>
      <CapabilityGrid
        id="principles-title"
        eyebrow={t("principles.eyebrow")}
        title={t.rich("principles.title", twoTone)}
        items={PRINCIPLES.map(([key, icon]) => ({
          icon,
          title: t(`principles.items.${key}.title`),
          body: t(`principles.items.${key}.body`, values),
        }))}
      />
      {siteConfig.team.length > 0 ? (
        <section aria-labelledby="team-title" className="py-20 sm:py-28">
          <Container className="flex flex-col gap-12">
            <SectionHeading
              id="team-title"
              align="center"
              title={t("team.title")}
            />
            <Reveal group className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {siteConfig.team.map((person) => (
                <figure
                  key={person.id}
                  className="card-surface overflow-hidden"
                >
                  <Image
                    src={person.photo}
                    alt=""
                    width={480}
                    height={560}
                    className="aspect-[6/7] w-full object-cover"
                  />
                  <figcaption className="flex flex-col p-5">
                    <span className="font-semibold">{person.name}</span>
                    <span className="text-muted-foreground text-sm">
                      {person.role[locale]}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </Reveal>
          </Container>
        </section>
      ) : null}
    </>
  );
}
