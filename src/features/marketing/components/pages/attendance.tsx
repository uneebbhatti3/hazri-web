import { Entrance } from "@/components/motion/entrance";
import { Reveal } from "@/components/motion/reveal";
import { useTranslations } from "next-intl";

import { ATTENDANCE_STATUSES } from "../../fixtures/register";
import { ClosingInvite } from "../closing-invite";
import { Entries } from "../entries";
import { ArrowLink } from "../links";
import { LiveRegister } from "../live-register";
import { PageContainer } from "../page-container";
import { PageIntro } from "../page-intro";
import { Section } from "../section";
import { StatusMark } from "../status-mark";

const TOPICS = ["edit", "parents", "summaries"] as const;
const GOALS = ["speed", "network"] as const;

export function AttendancePage() {
  const t = useTranslations("Attendance");
  const register = useTranslations("Register");

  return (
    <>
      <PageIntro title={t("title")} lead={t("lead")} />

      <Section className="pt-0 sm:pt-0">
        <PageContainer width="reading">
          <Entrance order={2}>
            <LiveRegister showHints />
          </Entrance>
        </PageContainer>
      </Section>

      <Section surface="sheet" aria-labelledby="statuses-title">
        <PageContainer>
          <h2 id="statuses-title" className="title-heading mb-8">
            {t("statusesTitle")}
          </h2>
          <Reveal
            as="dl"
            group
            className="grid gap-px sm:grid-cols-2 lg:grid-cols-4"
          >
            {ATTENDANCE_STATUSES.map((status) => (
              <div key={status} className="border-t pe-4 pt-4 pb-6">
                <dt className="flex items-center gap-2 text-lg font-semibold">
                  <StatusMark status={status} className="size-6" />
                  {register(`statuses.${status}`)}
                </dt>
                <dd className="mt-2">{t(`meanings.${status}`)}</dd>
              </div>
            ))}
          </Reveal>
        </PageContainer>
      </Section>

      <Section>
        <PageContainer>
          <h2 className="title-heading mb-8">{t("recordTitle")}</h2>
          <Entries
            items={TOPICS.map((id) => ({
              title: t(`topics.${id}.title`),
              body: t(`topics.${id}.body`),
            }))}
          />
        </PageContainer>
      </Section>

      <Section surface="ruled">
        <PageContainer className="bg-background flex max-w-4xl flex-col items-start gap-6 py-4">
          <h2 className="title-heading">{t("goalsTitle")}</h2>
          <Entries
            layout="columns"
            items={GOALS.map((id) => ({
              title: t(`goals.${id}.title`),
              body: t(`goals.${id}.body`),
            }))}
          />
          <ArrowLink href="/for/teachers">{t("teachersLink")}</ArrowLink>
        </PageContainer>
      </Section>

      <ClosingInvite />
    </>
  );
}
