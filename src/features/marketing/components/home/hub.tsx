import { useTranslations } from "next-intl";

import { siteConfig } from "@/config/site";

import { Container } from "../kit/container";
import { SectionHeading } from "../kit/section-heading";
import { twoTone } from "../kit/two-tone";

import { HubDiagram } from "./hub-diagram";

const NAV_KEYS = [
  "attendance",
  "fees",
  "exams",
  "timetable",
  "notices",
  "students",
  "parentApp",
] as const;

/** Everything connected: the module hub (Relink). */
export function Hub() {
  const t = useTranslations("Home.hub");
  const nav = useTranslations("Nav");
  const labels: Record<string, string> = {
    ...Object.fromEntries(NAV_KEYS.map((key) => [key, nav(key)])),
    staff: t("staff"),
  };

  return (
    <section
      aria-labelledby="hub-title"
      className="bg-muted overflow-hidden py-20 sm:py-28"
    >
      <Container className="flex flex-col gap-14">
        <SectionHeading
          id="hub-title"
          align="center"
          eyebrow={t("eyebrow")}
          title={t.rich("title", twoTone)}
          lead={t("lead")}
        />
        <HubDiagram labels={labels} centreLabel={siteConfig.name} />
      </Container>
    </section>
  );
}
