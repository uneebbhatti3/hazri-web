import { Reveal } from "@/components/motion/reveal";
import { useTranslations } from "next-intl";

import { ClosingInvite } from "../closing-invite";
import { FlowDiagram } from "../flow-diagram";
import { ArrowLink } from "../links";
import { PageContainer } from "../page-container";
import { PageIntro } from "../page-intro";
import { Section } from "../section";

type Module = {
  id: string;
  href?: string;
  link?: "attendance" | "fees" | "parents";
};

const GROUPS = {
  daily: [
    { id: "attendance", href: "/features/attendance", link: "attendance" },
    { id: "timetable" },
  ],
  money: [{ id: "fees", href: "/features/fees", link: "fees" }],
  people: [
    { id: "setup" },
    { id: "roles" },
    { id: "students" },
    { id: "staff" },
  ],
  communication: [
    { id: "notices" },
    { id: "views", href: "/for/parents", link: "parents" },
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
              className="grid gap-4 border-b py-10 last:border-b-0 lg:grid-cols-[23rem_1fr]"
            >
              <h2 id={`group-${group}`} className="title-heading">
                {t(`groups.${group}`)}
              </h2>
              <Reveal>
                <ul>
                  {GROUPS[group].map((module) => (
                    <li
                      key={module.id}
                      className="border-t py-4 first:border-t-0"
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
                    </li>
                  ))}
                </ul>
              </Reveal>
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
