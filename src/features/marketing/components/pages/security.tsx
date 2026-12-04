import { useTranslations } from "next-intl";

import { siteConfig } from "@/config/site";

import { ClosingInvite } from "../closing-invite";
import { Entries } from "../entries";
import { PageContainer } from "../page-container";
import { PageIntro } from "../page-intro";
import { Section } from "../section";

const TOPICS = [
  "separation",
  "roles",
  "audit",
  "backups",
  "children",
  "ownership",
] as const;

export function SecurityPage() {
  const t = useTranslations("Security");
  const email = siteConfig.contact.security;

  return (
    <>
      <PageIntro title={t("title")} lead={t("lead")} />
      <Section surface="sheet">
        <PageContainer>
          <p className="mb-8 max-w-2xl">{t("principle")}</p>
          <Entries
            items={TOPICS.map((id) => ({
              title: t(`topics.${id}.title`),
              body: t(`topics.${id}.body`),
            }))}
          />
        </PageContainer>
      </Section>
      <Section>
        <PageContainer width="reading" className="flex flex-col gap-3">
          <h2 className="title-heading">{t("report.title")}</h2>
          <p>{t("report.body")}</p>
          <a
            href={`mailto:${email}`}
            className="inline-flex min-h-11 items-center self-start text-lg font-medium underline underline-offset-4"
          >
            <bdi dir="ltr">{email}</bdi>
          </a>
        </PageContainer>
      </Section>
      <ClosingInvite />
    </>
  );
}
