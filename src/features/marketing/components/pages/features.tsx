import { useTranslations } from "next-intl";

import type { ProductPhase } from "../../types";
import { ClosingInvite } from "../closing-invite";
import { FlowDiagram } from "../flow-diagram";
import { ArrowLink } from "../links";
import { PageContainer } from "../page-container";
import { PageIntro } from "../page-intro";
import { Section } from "../section";
import { StatusChip } from "../status-chip";

type Module = {
  id: string;
  phase: ProductPhase;
  href?: string;
  link?: "attendance" | "fees" | "parents";
};

const GROUPS = {
  daily: [
    {
      id: "attendance",
      phase: "building",
      href: "/features/attendance",
      link: "attendance",
    },
    { id: "timetable", phase: "building" },
    { id: "lessonPlans", phase: "next" },
  ],
  money: [
    { id: "fees", phase: "building", href: "/features/fees", link: "fees" },
    { id: "payments", phase: "later" },
  ],
  people: [
    { id: "setup", phase: "building" },
    { id: "roles", phase: "building" },
    { id: "students", phase: "building" },
    { id: "staff", phase: "building" },
    { id: "hr", phase: "later" },
  ],
  learning: [
    { id: "exams", phase: "next" },
    { id: "homework", phase: "next" },
    { id: "material", phase: "next" },
    { id: "reports", phase: "next" },
    { id: "onlineExams", phase: "later" },
    { id: "transcripts", phase: "later" },
    { id: "library", phase: "later" },
  ],
  communication: [
    { id: "notices", phase: "building" },
    { id: "views", phase: "building", href: "/for/parents", link: "parents" },
    { id: "notifications", phase: "next" },
    { id: "messaging", phase: "later" },
    { id: "chat", phase: "later" },
    { id: "mobile", phase: "later" },
  ],
} as const satisfies Record<string, readonly Module[]>;

type GroupId = keyof typeof GROUPS;

export function FeaturesPage() {
  const t = useTranslations("Features");

  return (
    <>
      <PageIntro title={t("title")} lead={t("lead")} />
      <Section surface="sheet" className="py-6 sm:py-10">
        <PageContainer>
          {(Object.keys(GROUPS) as GroupId[]).map((group) => (
            <section
              key={group}
              aria-labelledby={`group-${group}`}
              className="grid gap-4 border-b py-10 last:border-b-0 lg:grid-cols-[16rem_1fr]"
            >
              <h2 id={`group-${group}`} className="title-heading">
                {t(`groups.${group}`)}
              </h2>
              <ul>
                {GROUPS[group].map((module) => (
                  <li
                    key={module.id}
                    className="flex flex-col gap-2 border-t py-4 first:border-t-0 sm:flex-row sm:items-start sm:justify-between sm:gap-6"
                  >
                    <div>
                      <h3 className="font-semibold">
                        {t(`modules.${module.id}.name`)}
                      </h3>
                      <p className="text-muted-foreground">
                        {t(`modules.${module.id}.line`)}
                      </p>
                      {"href" in module ? (
                        <ArrowLink href={module.href}>
                          {t(`links.${module.link}`)}
                        </ArrowLink>
                      ) : null}
                    </div>
                    <StatusChip
                      phase={module.phase}
                      className="shrink-0 self-start"
                    />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </PageContainer>
      </Section>
      <Section>
        <PageContainer className="flex flex-col gap-8">
          <h2 className="title-heading">{t("flow.title")}</h2>
          <FlowDiagram />
        </PageContainer>
      </Section>
      <ClosingInvite />
    </>
  );
}
