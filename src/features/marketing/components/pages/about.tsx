import { useTranslations } from "next-intl";

import { ClosingInvite } from "../closing-invite";
import { Entries } from "../entries";
import { PageContainer } from "../page-container";
import { PageIntro } from "../page-intro";
import { Section } from "../section";

const IDEAS = ["start", "together"] as const;
// TODO(owner): add a team section once names, roles and short bios are agreed.

export function AboutPage() {
  const t = useTranslations("About");

  return (
    <>
      <PageIntro title={t("title")} lead={t("lead")} />
      <Section surface="ruled">
        <PageContainer className="bg-background flex max-w-4xl flex-col gap-2 py-4 text-center">
          <p lang="ur" dir="rtl" className="display-heading">
            {t("word")}
          </p>
          <p className="text-lead">{t("meaning")}</p>
        </PageContainer>
      </Section>
      <Section>
        <PageContainer>
          <Entries
            layout="columns"
            items={IDEAS.map((id) => ({
              title: t(`ideas.${id}.title`),
              body: t(`ideas.${id}.body`),
            }))}
          />
        </PageContainer>
      </Section>
      <ClosingInvite />
    </>
  );
}
