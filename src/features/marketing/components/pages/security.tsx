import {
  DatabaseBackup,
  History,
  KeyRound,
  Lock,
  Mail,
  School,
  ShieldCheck,
  UserCog,
} from "lucide-react";
import { useTranslations } from "next-intl";

import { Reveal } from "@/components/motion/reveal";
import { siteConfig } from "@/config/site";

import { Card, CardText } from "../kit/card";
import { Container } from "../kit/container";
import { IconTile } from "../kit/icon-tile";
import { PopIn } from "../kit/pop-in";
import { SectionHeading } from "../kit/section-heading";
import { twoTone } from "../kit/two-tone";
import { PageHero } from "../page/page-hero";

const CARDS = [
  ["separate", School],
  ["roles", UserCog],
  ["encrypted", Lock],
  ["backups", DatabaseBackup],
  ["audit", History],
  ["accounts", KeyRound],
] as const;

const SCHOOLS = ["a", "b", "c"] as const;

/** A shield over three schools, each in its own locked box. */
function SeparationDiagram() {
  const t = useTranslations("Security.diagram");
  return (
    <div
      className="relative mx-auto flex max-w-md flex-col items-center gap-8"
      role="img"
      aria-label={t("label")}
    >
      <PopIn variant="device">
        <span className="bg-primary shadow-glow flex size-24 items-center justify-center rounded-[2rem] ring-8 ring-white">
          <ShieldCheck aria-hidden="true" className="size-11 text-white" />
        </span>
      </PopIn>
      <div className="grid w-full grid-cols-3 gap-3">
        {SCHOOLS.map((id, index) => (
          <PopIn key={id} order={index}>
            <div className="card-surface flex flex-col items-center gap-2 p-4 text-center">
              <IconTile
                icon={School}
                size="sm"
                tone={index === 0 ? "solid" : "soft"}
              />
              <span className="text-xs font-semibold">
                {t(`schools.${id}`)}
              </span>
              <span className="text-muted-foreground inline-flex items-center gap-1 text-[0.6875rem]">
                <Lock aria-hidden="true" className="size-3" />
                {t("own")}
              </span>
            </div>
          </PopIn>
        ))}
      </div>
    </div>
  );
}

/** How each school's data is kept separate and protected. Restates docs/security.md. */
export function SecurityPage() {
  const t = useTranslations("Security");
  const email = siteConfig.contact.security;

  return (
    <>
      <PageHero
        eyebrow={t("eyebrow")}
        title={t.rich("title", twoTone)}
        lead={t("lead")}
        demo={t("demo")}
        visual={<SeparationDiagram />}
      />
      <section aria-labelledby="protect-title" className="py-20 sm:py-28">
        <Container className="flex flex-col gap-12">
          <SectionHeading
            id="protect-title"
            align="center"
            eyebrow={t("cardsEyebrow")}
            title={t.rich("cardsTitle", twoTone)}
          />
          <Reveal group className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CARDS.map(([key, icon]) => (
              <Card key={key} className="gap-3 p-6">
                <IconTile icon={icon} />
                <h3 className="mt-2 text-lg font-semibold">
                  {t(`cards.${key}.title`)}
                </h3>
                <CardText>{t(`cards.${key}.body`)}</CardText>
              </Card>
            ))}
          </Reveal>
          <Reveal>
            <Card
              highlighted
              className="flex-col items-start gap-5 p-8 sm:flex-row sm:items-center sm:p-10"
            >
              <IconTile icon={Mail} tone="glass" size="lg" />
              <div className="flex flex-1 flex-col gap-1">
                <h3 className="text-2xl font-semibold">{t("report.title")}</h3>
                <CardText>{t("report.body")}</CardText>
              </div>
              <a
                href={`mailto:${email}`}
                className="text-primary inline-flex min-h-12 items-center rounded-full bg-white px-6 font-semibold hover:bg-white/90"
              >
                <bdi dir="ltr">{email}</bdi>
              </a>
            </Card>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
