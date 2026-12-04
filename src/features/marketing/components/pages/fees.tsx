import { useTranslations } from "next-intl";

import { ClosingInvite } from "../closing-invite";
import { Entries } from "../entries";
import { LedgerTable } from "../ledger-table";
import { PageContainer } from "../page-container";
import { PageIntro } from "../page-intro";
import { Section } from "../section";
import { TickList } from "../tick-list";

const TOPICS = [
  "heads",
  "vouchers",
  "receipts",
  "concessions",
  "reversals",
  "dues",
] as const;

export function FeesPage() {
  const t = useTranslations("Fees");

  return (
    <>
      <PageIntro title={t("title")} lead={t("lead")} />

      <Section className="pt-0 sm:pt-0">
        <PageContainer className="grid gap-10 lg:grid-cols-[2fr_1fr]">
          <div className="min-w-0">
            <LedgerTable interactive />
          </div>
          <div className="border-highlight self-start border-s-4 ps-5">
            <h2 className="text-xl font-semibold">{t("try.title")}</h2>
            <p className="mt-2">{t("try.body")}</p>
          </div>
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
        </PageContainer>
      </Section>

      <Section>
        <PageContainer>
          <h2 className="title-heading">{t("parents.title")}</h2>
          <TickList
            className="mt-6"
            items={[
              t("parents.dues"),
              t("parents.history"),
              t("parents.receipts"),
            ]}
          />
        </PageContainer>
      </Section>

      <ClosingInvite />
    </>
  );
}
