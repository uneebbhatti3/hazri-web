import { Entrance } from "@/components/motion/entrance";
import { useTranslations } from "next-intl";

import { ClosingInvite } from "../closing-invite";
import { Entries } from "../entries";
import { ArrowLink } from "../links";
import { MorningView } from "../morning-view";
import { PageContainer } from "../page-container";
import { PageIntro } from "../page-intro";
import { Section } from "../section";

const TOPICS = ["structure", "access", "audit", "login", "export"] as const;

export function PrincipalsPage() {
  const t = useTranslations("Principals");

  return (
    <>
      <PageIntro title={t("title")} lead={t("lead")} />
      <Section className="pt-0 sm:pt-0">
        <PageContainer>
          <Entrance order={2}>
            <MorningView />
          </Entrance>
        </PageContainer>
      </Section>
      <Section surface="sheet">
        <PageContainer>
          <h2 className="title-heading mb-8">{t("topicsTitle")}</h2>
          <Entries
            items={TOPICS.map((id) => ({
              title: t(`topics.${id}.title`),
              body: t(`topics.${id}.body`),
            }))}
          />
          <div className="mt-8 flex flex-wrap gap-6">
            <ArrowLink href="/security">{t("securityLink")}</ArrowLink>
            <ArrowLink href="/features">{t("featuresLink")}</ArrowLink>
          </div>
        </PageContainer>
      </Section>
      <ClosingInvite />
    </>
  );
}
