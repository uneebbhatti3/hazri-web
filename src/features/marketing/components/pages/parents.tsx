import { Reveal } from "@/components/motion/reveal";
import { useTranslations } from "next-intl";

import { ClosingInvite } from "../closing-invite";
import { Entries } from "../entries";
import { PageContainer } from "../page-container";
import { PageIntro } from "../page-intro";
import { ParentView } from "../parent-view";
import { Section } from "../section";

const TOPICS = [
  "attendance",
  "fees",
  "notices",
  "children",
  "privacy",
] as const;

export function ParentsPage() {
  const t = useTranslations("Parents");

  return (
    <>
      {/* TODO(owner): confirm that parents get accounts (PRD open decision 5). */}
      <PageIntro title={t("title")} lead={t("lead")} />
      <Section surface="sheet">
        <PageContainer className="grid items-start gap-12 lg:grid-cols-[24rem_1fr]">
          <Reveal effect="zoom">
            <ParentView />
          </Reveal>
          <div>
            <h2 className="title-heading mb-6">{t("topicsTitle")}</h2>
            <Entries
              layout="columns"
              items={TOPICS.map((id) => ({
                title: t(`topics.${id}.title`),
                body: t(`topics.${id}.body`),
              }))}
            />
          </div>
        </PageContainer>
      </Section>
      <ClosingInvite />
    </>
  );
}
