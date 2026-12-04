import { useTranslations } from "next-intl";

import { AbsentMark } from "@/components/shared/tick";

import { ArrowLink, ButtonLink } from "../links";
import { PageContainer } from "../page-container";
import { Section } from "../section";

export function NotFoundPage() {
  const t = useTranslations("NotFound");

  return (
    <Section>
      <PageContainer className="flex flex-col items-start gap-6">
        <AbsentMark className="text-danger size-14" />
        <h1 className="display-heading">{t("title")}</h1>
        <p className="text-lead">{t("body")}</p>
        <ButtonLink href="/">{t("home")}</ButtonLink>
        <div className="flex flex-wrap gap-6">
          <ArrowLink href="/features">{t("features")}</ArrowLink>
          <ArrowLink href="/pilot">{t("pilot")}</ArrowLink>
        </div>
      </PageContainer>
    </Section>
  );
}
